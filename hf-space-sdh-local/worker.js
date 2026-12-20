/**
 * Dedicated ES module Web Worker for client-side Whisper transcription
 * using Transformers.js v3.8.1 (on-demand loading, browser cache enabled).
 *
 * WebGPU is used only when navigator.gpu.requestAdapter() returns a valid adapter.
 * Precision selects fp16 only when adapter.features.has('shader-f16') is true;
 * otherwise { encoder_model: 'fp32', decoder_model_merged: 'q4' } is used.
 * Any WebGPU load or inference failure falls back cleanly to WASM (q8).
 *
 * Association Nuages de Couleurs (RNA W763012103) — CC BY-SA 4.0
 */

import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels = false;
env.useBrowserCache = true;

const MODEL_MAP = {
  tiny: 'onnx-community/whisper-tiny',
  base: 'onnx-community/whisper-base',
};

const cachedPipelines = new Map();
let queue = Promise.resolve();
let detectedBackend = null;

async function detectBackend() {
  if (detectedBackend) return detectedBackend;

  if (typeof navigator !== 'undefined' && 'gpu' in navigator && navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const supportsF16 = adapter.features.has('shader-f16');
        detectedBackend = { device: 'webgpu', supportsF16 };
        return detectedBackend;
      }
    } catch {
      // Fall through to WASM CPU backend.
    }
  }

  detectedBackend = { device: 'wasm', supportsF16: false };
  return detectedBackend;
}

function getDtypeConfig(device, supportsF16) {
  if (device === 'webgpu') {
    if (supportsF16) {
      return { encoder_model: 'fp16', decoder_model_merged: 'fp16' };
    }
    return { encoder_model: 'fp32', decoder_model_merged: 'q4' };
  }
  return 'q8';
}

function cacheKey(modelKey, device) {
  return `${modelKey}:${device}`;
}

async function getTranscriber(modelKey, device, supportsF16, progressCallback) {
  const key = cacheKey(modelKey, device);
  if (cachedPipelines.has(key)) {
    return cachedPipelines.get(key);
  }

  const modelId = MODEL_MAP[modelKey] ?? MODEL_MAP.tiny;
  const dtype = getDtypeConfig(device, supportsF16);

  const loadPromise = pipeline('automatic-speech-recognition', modelId, {
    device,
    dtype,
    progress_callback: progressCallback,
  }).catch((err) => {
    cachedPipelines.delete(key);
    throw err;
  });

  cachedPipelines.set(key, loadPromise);
  return loadPromise;
}

async function disposeCached(modelKey, device) {
  const key = cacheKey(modelKey, device);
  const existing = cachedPipelines.get(key);
  cachedPipelines.delete(key);
  if (!existing) return;
  try {
    const instance = await existing;
    if (instance && typeof instance.dispose === 'function') {
      await instance.dispose();
    }
  } catch {
    // Ignore disposal errors during fallback.
  }
}

async function runTranscription({ audio, modelKey = 'tiny', language = 'fr' }) {
  const startedAt = performance.now();
  const safeModelKey = modelKey in MODEL_MAP ? modelKey : 'tiny';
  const modelId = MODEL_MAP[safeModelKey];
  const backendInfo = await detectBackend();

  let activeDevice = backendInfo.device;
  let fallbackReason = null;

  const fileProgress = new Map();
  const reportProgress = (info) => {
    if (!info) return;
    if (info.status === 'progress' && info.file) {
      const pct = Number.isFinite(info.progress) ? Math.max(0, Math.min(100, info.progress)) : 0;
      fileProgress.set(info.file, pct);
      const values = Array.from(fileProgress.values());
      const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : pct;
      self.postMessage({
        type: 'progress',
        file: info.file,
        fileProgress: pct,
        overallProgress: avg,
        backend: activeDevice,
      });
    } else if (info.status === 'done' && info.file) {
      fileProgress.set(info.file, 100);
    } else if (info.status === 'initiate' && info.file) {
      if (!fileProgress.has(info.file)) fileProgress.set(info.file, 0);
      self.postMessage({
        type: 'status',
        stage: 'downloading',
        backend: activeDevice,
        modelId,
        file: info.file,
      });
    }
  };

  const transcribeOptions = {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    ...(language && language !== 'auto' ? { language, task: 'transcribe' } : {}),
  };

  const execute = async (device, supportsF16) => {
    activeDevice = device;
    self.postMessage({
      type: 'status',
      stage: 'loading',
      backend: device,
      supportsF16,
      modelId,
    });

    const transcriber = await getTranscriber(safeModelKey, device, supportsF16, reportProgress);

    self.postMessage({
      type: 'ready',
      backend: device,
      supportsF16,
      modelId,
    });

    self.postMessage({
      type: 'status',
      stage: 'transcribing',
      backend: device,
      modelId,
    });

    return transcriber(audio, transcribeOptions);
  };

  try {
    let result;
    try {
      result = await execute(backendInfo.device, backendInfo.supportsF16);
    } catch (firstErr) {
      if (backendInfo.device !== 'webgpu') {
        throw firstErr;
      }
      fallbackReason = firstErr?.message || 'WebGPU unavailable during runtime';
      await disposeCached(safeModelKey, 'webgpu');
      detectedBackend = { device: 'wasm', supportsF16: false };
      fileProgress.clear();
      self.postMessage({
        type: 'status',
        stage: 'fallback',
        backend: 'wasm',
        reason: fallbackReason,
        modelId,
      });
      result = await execute('wasm', false);
    }

    const chunks =
      Array.isArray(result?.chunks) && result.chunks.length > 0
        ? result.chunks
        : [{ timestamp: [0, null], text: result?.text ?? '' }];

    self.postMessage({
      type: 'complete',
      text: result?.text ?? '',
      chunks,
      backend: activeDevice,
      fallbackReason,
      modelId,
      elapsedMs: Math.round(performance.now() - startedAt),
    });
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err?.message || String(err),
      backend: activeDevice,
      modelId,
    });
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'probe') {
    detectBackend().then((info) => {
      self.postMessage({ type: 'backend', ...info });
    });
    return;
  }

  if (data.type === 'transcribe') {
    queue = queue.then(() => runTranscription(data));
  }
});
