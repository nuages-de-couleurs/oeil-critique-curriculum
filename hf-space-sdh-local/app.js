/**
 * Client-side controller for Sous-titres SDH Local (Transformers.js Whisper).
 * Cross-browser audio decoding -> 16 kHz mono OfflineAudioContext resample -> Web Worker.
 *
 * Association Nuages de Couleurs (RNA W763012103) — CC BY-SA 4.0
 */

import { buildSubtitles, srtToVtt, checkSdhCompliance } from './sdh.js';

const TARGET_SAMPLE_RATE = 16000;
const MAX_CHARS = 42;
const MAX_LINES = 2;

const I18N = {
  fr: {
    pageTitle: 'Sous-titres SDH Local · Nuages de Couleurs',
    skip: "Aller à l'outil",
    kicker: 'NUAGES DE COULEURS · ACCESSIBILITÉ · 100 % LOCAL',
    title: 'Sous-titres SDH Local',
    backendDefault: 'Confidentialité · 0 serveur',
    privacyTitle: '100 % dans votre navigateur (RGPD) :',
    privacyBody:
      'Zéro serveur · Zéro envoi audio · Zéro cookie — les modèles Whisper restent en cache local pour fonctionner hors ligne après le premier chargement.',
    step1Kicker: 'ÉTAPE 01 · SOURCE AUDIO OU VIDÉO',
    step1Heading: 'Charger un extrait à sous-titrer',
    noFile: 'Aucun fichier',
    dropTitle: 'Glissez un fichier audio ou vidéo ici',
    dropHint: 'MP3, WAV, M4A, OGG, WebM ou MP4 · reste uniquement en mémoire vive (RAM).',
    pickFile: 'Choisir un fichier',
    sampleBtn: "Tester avec l'extrait FR (6 s)",
    micStart: 'Enregistrer au micro',
    micStop: 'Arrêter l’enregistrement',
    step2Kicker: 'ÉTAPE 02 · PARAMÈTRES WHISPER & SDH',
    step2Heading: 'Configurer la transcription locale',
    modelIdle: 'Modèle non téléchargé',
    modelReady: (dev) => `Modèle prêt (${dev})`,
    lblLanguage: 'Langue parlée',
    langFr: 'Français',
    langEn: 'English',
    langAuto: 'Détection auto',
    lblModel: 'Modèle Whisper open-source',
    modelTiny: 'Whisper Tiny · rapide (~41 Mo WASM)',
    modelBase: 'Whisper Base · plus précis FR (~75 Mo WASM)',
    lblSdh: 'Format SDH accessible (≤ 42 car./ligne · 2 lignes max, découpage proportionnel)',
    clearBtn: 'Effacer (vider la mémoire)',
    runBtn: 'Générer les sous-titres (.SRT / .VTT)',
    runningBtn: 'Transcription en cours…',
    step3Kicker: 'ÉTAPE 03 · RELECTURE & EXPORT ACCESSIBLE',
    step3Heading: 'Éditer et télécharger .SRT / .VTT',
    complianceWait: 'En attente',
    complianceOk: (n) => `✓ Conforme SDH (${n} bloc${n > 1 ? 's' : ''})`,
    complianceWarn: (v, n) => `⚠ ${v} bloc${v > 1 ? 's' : ''} > ${MAX_CHARS} car. / ${MAX_LINES} lignes (${n})`,
    lblTags: 'Balises sonores :',
    placeholder:
      'Les sous-titres générés apparaîtront ici. Relisez les noms propres et ajoutez les balises sonores utiles aux publics sourds et malentendants.',
    exportNote: 'Les exports .SRT et .VTT reflètent directement vos modifications ci-dessus.',
    copyBtn: 'Copier',
    copiedBtn: 'Copié ✓',
    dlVttBtn: 'Télécharger .VTT',
    dlSrtBtn: 'Télécharger .SRT',
    footNote:
      'Association Nuages de Couleurs (Loi 1901 · RNA W763012103 · SIRET 811 115 997 00017) · Zéro compte · Zéro cookie · CC BY-SA 4.0',
    linkProg: 'Programme 2027',
    linkRes: 'Ressources',
    linkQuiz: 'Atelier Vrai ou Synthétique ?',
    linkRepo: 'GitHub (CC BY-SA 4.0)',
    loadingSample: "Chargement de l'extrait FR de démonstration…",
    decoding: 'Décodage audio local en 16 kHz mono…',
    readyClip: (name, sec) => `${name} (${sec.toFixed(1)} s)`,
    statusLoading: (dev) => `Préparation du moteur local (${dev})…`,
    statusDownloading: (dev, pct) => `Téléchargement du modèle (${dev}) : ${Math.round(pct)} %`,
    statusFallback: 'WebGPU indisponible sur cet appareil — repli automatique vers WebAssembly (CPU).',
    statusTranscribing: (dev) => `Transcription locale en cours (${dev})…`,
    statusDone: (n, dev, sec) => `Terminé · ${n} bloc(s) généré(s) · Moteur : ${dev} · ${sec} s.`,
    statusError: (msg) => `Erreur : ${msg}`,
    micDenied: "Accès au micro refusé ou indisponible dans ce navigateur.",
    decodeError: 'Impossible de lire ce fichier audio/vidéo dans le navigateur.',
  },
  en: {
    pageTitle: 'Local SDH Subtitles · Nuages de Couleurs',
    skip: 'Skip to tool',
    kicker: 'NUAGES DE COULEURS · ACCESSIBILITY · 100% LOCAL',
    title: 'Local SDH Subtitles',
    backendDefault: 'Privacy · 0 server',
    privacyTitle: '100% in your browser (GDPR-safe):',
    privacyBody:
      'Zero server · Zero audio upload · Zero cookies — Whisper weights stay cached locally for offline reuse after the first download.',
    step1Kicker: 'STEP 01 · AUDIO OR VIDEO SOURCE',
    step1Heading: 'Load a clip to subtitle',
    noFile: 'No file loaded',
    dropTitle: 'Drop an audio or video file here',
    dropHint: 'MP3, WAV, M4A, OGG, WebM, or MP4 · kept strictly in local RAM.',
    pickFile: 'Choose a file',
    sampleBtn: 'Try FR demo clip (6 s)',
    micStart: 'Record microphone',
    micStop: 'Stop recording',
    step2Kicker: 'STEP 02 · WHISPER & SDH OPTIONS',
    step2Heading: 'Configure local transcription',
    modelIdle: 'Model not downloaded',
    modelReady: (dev) => `Model ready (${dev})`,
    lblLanguage: 'Spoken language',
    langFr: 'French',
    langEn: 'English',
    langAuto: 'Auto-detect',
    lblModel: 'Open-source Whisper model',
    modelTiny: 'Whisper Tiny · fast (~41 MB WASM)',
    modelBase: 'Whisper Base · more accurate FR (~75 MB WASM)',
    lblSdh: 'Accessible SDH format (≤ 42 chars/line · max 2 lines, proportional split)',
    clearBtn: 'Clear (wipe RAM)',
    runBtn: 'Generate subtitles (.SRT / .VTT)',
    runningBtn: 'Transcribing locally…',
    step3Kicker: 'STEP 03 · REVIEW & ACCESSIBLE EXPORT',
    step3Heading: 'Edit and download .SRT / .VTT',
    complianceWait: 'Waiting',
    complianceOk: (n) => `✓ SDH compliant (${n} cue${n > 1 ? 's' : ''})`,
    complianceWarn: (v, n) => `⚠ ${v} cue${v > 1 ? 's' : ''} > ${MAX_CHARS} chars / ${MAX_LINES} lines (${n})`,
    lblTags: 'Sound cues:',
    placeholder:
      'Generated subtitles will appear here. Review proper nouns and insert sound cues for deaf and hard-of-hearing audiences.',
    exportNote: '.SRT and .VTT downloads reflect your live edits above.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied ✓',
    dlVttBtn: 'Download .VTT',
    dlSrtBtn: 'Download .SRT',
    footNote:
      'Association Nuages de Couleurs (Loi 1901 · RNA W763012103 · SIRET 811 115 997 00017) · Zero accounts · Zero cookies · CC BY-SA 4.0',
    linkProg: '2027 Program',
    linkRes: 'Resources',
    linkQuiz: 'Real or Synthetic Quiz',
    linkRepo: 'GitHub (CC BY-SA 4.0)',
    loadingSample: 'Loading French demo clip…',
    decoding: 'Decoding audio locally to 16 kHz mono…',
    readyClip: (name, sec) => `${name} (${sec.toFixed(1)} s)`,
    statusLoading: (dev) => `Preparing local engine (${dev})…`,
    statusDownloading: (dev, pct) => `Downloading model (${dev}): ${Math.round(pct)}%`,
    statusFallback: 'WebGPU unavailable on this device — automatically falling back to WebAssembly (CPU).',
    statusTranscribing: (dev) => `Transcribing locally (${dev})…`,
    statusDone: (n, dev, sec) => `Done · ${n} cue(s) generated · Engine: ${dev} · ${sec} s.`,
    statusError: (msg) => `Error: ${msg}`,
    micDenied: 'Microphone permission denied or unavailable in this browser.',
    decodeError: 'Unable to decode this audio/video file in the browser.',
  },
};

const el = {
  skipLink: document.getElementById('skip-link'),
  kickerText: document.getElementById('kicker-text'),
  brandTitle: document.getElementById('brand-title'),
  backendPill: document.getElementById('backend-pill'),
  privacyTitle: document.getElementById('privacy-title'),
  privacyBody: document.getElementById('privacy-body'),
  step1Kicker: document.getElementById('step1-kicker'),
  step1Heading: document.getElementById('step1-heading'),
  clipBadge: document.getElementById('clip-badge'),
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('file-input'),
  dropzoneTitle: document.getElementById('dropzone-title'),
  dropzoneHint: document.getElementById('dropzone-hint'),
  pickFileBtn: document.getElementById('pick-file-btn'),
  sampleBtn: document.getElementById('sample-btn'),
  micBtn: document.getElementById('mic-btn'),
  audioPreview: document.getElementById('audio-preview'),
  audioPlayer: document.getElementById('audio-player'),
  step2Kicker: document.getElementById('step2-kicker'),
  step2Heading: document.getElementById('step2-heading'),
  modelBadge: document.getElementById('model-badge'),
  lblLanguage: document.getElementById('lbl-language'),
  languageSelect: document.getElementById('language-select'),
  lblModel: document.getElementById('lbl-model'),
  modelSelect: document.getElementById('model-select'),
  sdhCheckbox: document.getElementById('sdh-checkbox'),
  lblSdh: document.getElementById('lbl-sdh'),
  clearBtn: document.getElementById('clear-btn'),
  runBtn: document.getElementById('run-btn'),
  statusBox: document.getElementById('status-box'),
  statusText: document.getElementById('status-text'),
  statusMeta: document.getElementById('status-meta'),
  progressTrack: document.getElementById('progress-track'),
  progressFill: document.getElementById('progress-fill'),
  step3Kicker: document.getElementById('step3-kicker'),
  step3Heading: document.getElementById('step3-heading'),
  complianceBadge: document.getElementById('compliance-badge'),
  lblTags: document.getElementById('lbl-tags'),
  srtEditor: document.getElementById('srt-editor'),
  exportNote: document.getElementById('export-note'),
  copyBtn: document.getElementById('copy-btn'),
  dlVttBtn: document.getElementById('dl-vtt-btn'),
  dlSrtBtn: document.getElementById('dl-srt-btn'),
  footNote: document.getElementById('foot-note'),
  linkProg: document.getElementById('link-prog'),
  linkRes: document.getElementById('link-res'),
  linkQuiz: document.getElementById('link-quiz'),
  linkRepo: document.getElementById('link-repo'),
};

const state = {
  lang: 'fr',
  audioBlob: null,
  audioName: '',
  audioUrl: null,
  audioSamples: null,
  audioDuration: 0,
  lastChunks: null,
  activeBackend: null,
  modelLoaded: false,
  isBusy: false,
  elapsedTimer: null,
  startedAt: 0,
  mediaRecorder: null,
  recordedChunks: [],
  recordingStream: null,
};

const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });

function t() {
  return I18N[state.lang];
}

function backendLabel(device) {
  return device === 'webgpu' ? 'WebGPU' : 'WASM CPU';
}

function applyLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'fr';
  const copy = t();
  document.documentElement.lang = state.lang;
  document.title = copy.pageTitle;

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    const active = btn.dataset.lang === state.lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  el.skipLink.textContent = copy.skip;
  el.kickerText.textContent = copy.kicker;
  el.brandTitle.innerHTML = `${copy.title}<span class="dot">.</span>`;
  el.backendPill.textContent = state.activeBackend
    ? `${backendLabel(state.activeBackend)} · 0 serveur`
    : copy.backendDefault;
  el.privacyTitle.textContent = copy.privacyTitle;
  el.privacyBody.textContent = copy.privacyBody;
  el.step1Kicker.textContent = copy.step1Kicker;
  el.step1Heading.textContent = copy.step1Heading;
  el.clipBadge.textContent = state.audioSamples
    ? copy.readyClip(state.audioName, state.audioDuration)
    : copy.noFile;
  el.dropzoneTitle.textContent = copy.dropTitle;
  el.dropzoneHint.textContent = copy.dropHint;
  el.pickFileBtn.textContent = copy.pickFile;
  el.sampleBtn.textContent = copy.sampleBtn;
  el.micBtn.textContent =
    state.mediaRecorder && state.mediaRecorder.state === 'recording' ? copy.micStop : copy.micStart;
  el.step2Kicker.textContent = copy.step2Kicker;
  el.step2Heading.textContent = copy.step2Heading;
  el.modelBadge.textContent = state.modelLoaded
    ? copy.modelReady(backendLabel(state.activeBackend))
    : copy.modelIdle;
  el.lblLanguage.textContent = copy.lblLanguage;
  el.languageSelect.options[0].textContent = copy.langFr;
  el.languageSelect.options[1].textContent = copy.langEn;
  el.languageSelect.options[2].textContent = copy.langAuto;
  el.lblModel.textContent = copy.lblModel;
  el.modelSelect.options[0].textContent = copy.modelTiny;
  el.modelSelect.options[1].textContent = copy.modelBase;
  el.lblSdh.textContent = copy.lblSdh;
  el.clearBtn.textContent = copy.clearBtn;
  el.runBtn.textContent = state.isBusy ? copy.runningBtn : copy.runBtn;
  el.step3Kicker.textContent = copy.step3Kicker;
  el.step3Heading.textContent = copy.step3Heading;
  el.lblTags.textContent = copy.lblTags;
  el.srtEditor.placeholder = copy.placeholder;
  el.exportNote.textContent = copy.exportNote;
  el.copyBtn.textContent = copy.copyBtn;
  el.dlVttBtn.textContent = copy.dlVttBtn;
  el.dlSrtBtn.textContent = copy.dlSrtBtn;
  el.footNote.textContent = copy.footNote;
  el.linkProg.textContent = copy.linkProg;
  el.linkRes.textContent = copy.linkRes;
  el.linkQuiz.textContent = copy.linkQuiz;
  el.linkRepo.textContent = copy.linkRepo;

  updateComplianceUI();
}

function setStatus(message, progress = null, isError = false) {
  el.statusBox.hidden = false;
  el.statusText.textContent = message;
  el.progressFill.classList.toggle('is-error', Boolean(isError));
  if (typeof progress === 'number' && Number.isFinite(progress)) {
    const pct = Math.max(0, Math.min(100, Math.round(progress)));
    el.progressFill.style.width = `${pct}%`;
    el.progressTrack.setAttribute('aria-valuenow', String(pct));
  }
}

function startElapsedTimer() {
  stopElapsedTimer();
  state.startedAt = performance.now();
  el.statusMeta.textContent = '0 s';
  state.elapsedTimer = window.setInterval(() => {
    const secs = Math.floor((performance.now() - state.startedAt) / 1000);
    el.statusMeta.textContent = `${secs} s`;
  }, 500);
}

function stopElapsedTimer() {
  if (state.elapsedTimer !== null) {
    window.clearInterval(state.elapsedTimer);
    state.elapsedTimer = null;
  }
}

function updateComplianceUI() {
  const copy = t();
  const srtText = el.srtEditor.value;
  const hasText = srtText.trim().length > 0;
  el.copyBtn.disabled = !hasText;
  el.dlSrtBtn.disabled = !hasText;
  el.dlVttBtn.disabled = !hasText;

  if (!hasText) {
    el.complianceBadge.textContent = copy.complianceWait;
    el.complianceBadge.classList.remove('is-ok', 'is-warn');
    return;
  }

  const res = checkSdhCompliance(srtText, MAX_CHARS, MAX_LINES);
  if (res.compliant) {
    el.complianceBadge.textContent = copy.complianceOk(res.cueCount);
    el.complianceBadge.classList.add('is-ok');
    el.complianceBadge.classList.remove('is-warn');
  } else {
    el.complianceBadge.textContent = copy.complianceWarn(res.violations, res.cueCount);
    el.complianceBadge.classList.add('is-warn');
    el.complianceBadge.classList.remove('is-ok');
  }
}

function revokeAudioUrl() {
  if (state.audioUrl) {
    URL.revokeObjectURL(state.audioUrl);
    state.audioUrl = null;
  }
}

async function decodeTo16kMono(blob) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetLength = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
    const offline = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const samples = new Float32Array(rendered.getChannelData(0));
    return { samples, duration: decoded.duration };
  } finally {
    if (ctx && typeof ctx.close === 'function') {
      await ctx.close().catch(() => {});
    }
  }
}

async function loadBlob(blob, labelName) {
  const copy = t();
  try {
    setStatus(copy.decoding, 12, false);
    const { samples, duration } = await decodeTo16kMono(blob);
    revokeAudioUrl();
    state.audioBlob = blob;
    state.audioName = labelName;
    state.audioSamples = samples;
    state.audioDuration = duration;
    state.audioUrl = URL.createObjectURL(blob);

    el.audioPlayer.src = state.audioUrl;
    el.audioPreview.hidden = false;
    el.clipBadge.textContent = copy.readyClip(labelName, duration);
    el.runBtn.disabled = state.isBusy;
    setStatus(copy.readyClip(labelName, duration), 100, false);
  } catch {
    state.audioSamples = null;
    el.runBtn.disabled = true;
    setStatus(copy.decodeError, 0, true);
  }
}

function renderSubtitlesFromChunks() {
  if (!state.lastChunks) return;
  const { srt } = buildSubtitles(state.lastChunks, {
    sdhMode: el.sdhCheckbox.checked,
    maxChars: MAX_CHARS,
    maxLines: MAX_LINES,
  });
  el.srtEditor.value = srt;
  updateComplianceUI();
}

function downloadText(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function insertCueAtCursor(cueText) {
  const editor = el.srtEditor;
  const start = editor.selectionStart ?? editor.value.length;
  const end = editor.selectionEnd ?? editor.value.length;
  const before = editor.value.slice(0, start);
  const after = editor.value.slice(end);
  const prefix = before && !before.endsWith(' ') && !before.endsWith('\n') ? ' ' : '';
  const suffix = after && !after.startsWith(' ') && !after.startsWith('\n') ? ' ' : '';
  editor.value = `${before}${prefix}${cueText}${suffix}${after}`;
  const cursor = (before + prefix + cueText + suffix).length;
  editor.focus();
  editor.setSelectionRange(cursor, cursor);
  updateComplianceUI();
}

function stopRecordingIfActive() {
  if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
    state.mediaRecorder.stop();
  }
  if (state.recordingStream) {
    state.recordingStream.getTracks().forEach((track) => track.stop());
    state.recordingStream = null;
  }
}

function clearMemory() {
  stopRecordingIfActive();
  stopElapsedTimer();
  revokeAudioUrl();
  state.audioBlob = null;
  state.audioName = '';
  state.audioSamples = null;
  state.audioDuration = 0;
  state.lastChunks = null;
  el.audioPlayer.removeAttribute('src');
  el.audioPreview.hidden = true;
  el.fileInput.value = '';
  el.srtEditor.value = '';
  el.statusBox.hidden = true;
  el.progressFill.style.width = '0%';
  el.progressTrack.setAttribute('aria-valuenow', '0');
  el.statusMeta.textContent = '';
  el.runBtn.disabled = true;
  el.clipBadge.textContent = t().noFile;
  updateComplianceUI();
}

worker.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;
  const copy = t();

  if (data.type === 'backend') {
    state.activeBackend = data.device;
    el.backendPill.textContent = `${backendLabel(data.device)} · 0 serveur`;
    return;
  }

  if (data.type === 'status') {
    state.activeBackend = data.backend || state.activeBackend;
    if (data.backend) {
      el.backendPill.textContent = `${backendLabel(data.backend)} · 0 serveur`;
    }
    if (data.stage === 'loading' || data.stage === 'downloading') {
      setStatus(copy.statusLoading(backendLabel(data.backend)), 8, false);
    } else if (data.stage === 'fallback') {
      setStatus(copy.statusFallback, 15, false);
    } else if (data.stage === 'transcribing') {
      setStatus(copy.statusTranscribing(backendLabel(data.backend)), 92, false);
    }
    return;
  }

  if (data.type === 'progress') {
    const pct = Math.max(5, Math.min(90, data.overallProgress ?? data.fileProgress ?? 0));
    setStatus(copy.statusDownloading(backendLabel(data.backend), data.overallProgress ?? 0), pct, false);
    return;
  }

  if (data.type === 'ready') {
    state.modelLoaded = true;
    state.activeBackend = data.backend;
    el.modelBadge.textContent = copy.modelReady(backendLabel(data.backend));
    el.backendPill.textContent = `${backendLabel(data.backend)} · 0 serveur`;
    return;
  }

  if (data.type === 'complete') {
    stopElapsedTimer();
    state.isBusy = false;
    state.modelLoaded = true;
    state.activeBackend = data.backend;
    state.lastChunks = data.chunks;
    renderSubtitlesFromChunks();

    const cueCount = checkSdhCompliance(el.srtEditor.value, MAX_CHARS, MAX_LINES).cueCount;
    const secs = ((data.elapsedMs ?? 0) / 1000).toFixed(1);
    el.modelBadge.textContent = copy.modelReady(backendLabel(data.backend));
    el.backendPill.textContent = `${backendLabel(data.backend)} · 0 serveur`;
    el.runBtn.textContent = copy.runBtn;
    el.runBtn.disabled = !state.audioSamples;
    el.statusMeta.textContent = `${secs} s`;
    setStatus(copy.statusDone(cueCount, backendLabel(data.backend), secs), 100, false);
    return;
  }

  if (data.type === 'error') {
    stopElapsedTimer();
    state.isBusy = false;
    el.runBtn.textContent = copy.runBtn;
    el.runBtn.disabled = !state.audioSamples;
    setStatus(copy.statusError(data.message), 100, true);
  }
});

// Events
document.querySelectorAll('[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

el.pickFileBtn.addEventListener('click', () => el.fileInput.click());

el.fileInput.addEventListener('change', () => {
  const file = el.fileInput.files?.[0];
  if (file) loadBlob(file, file.name);
});

el.dropzone.addEventListener('keydown', (event) => {
  if (event.target === el.dropzone && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    el.fileInput.click();
  }
});

['dragenter', 'dragover'].forEach((evt) => {
  el.dropzone.addEventListener(evt, (event) => {
    event.preventDefault();
    el.dropzone.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  el.dropzone.addEventListener(evt, (event) => {
    event.preventDefault();
    el.dropzone.classList.remove('is-dragover');
  });
});

el.dropzone.addEventListener('drop', (event) => {
  const file = event.dataTransfer?.files?.[0];
  if (file) loadBlob(file, file.name);
});

el.sampleBtn.addEventListener('click', async () => {
  const copy = t();
  try {
    setStatus(copy.loadingSample, 5, false);
    const res = await fetch('./assets/sample-fr.wav');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    await loadBlob(blob, 'sample-fr.wav');
  } catch (err) {
    setStatus(copy.statusError(err?.message || String(err)), 0, true);
  }
});

if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
  el.micBtn.hidden = false;
  el.micBtn.addEventListener('click', async () => {
    const copy = t();
    if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
      state.mediaRecorder.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.recordingStream = stream;
      state.recordedChunks = [];
      const recorder = new MediaRecorder(stream);
      state.mediaRecorder = recorder;

      recorder.addEventListener('dataavailable', (event) => {
        if (event.data && event.data.size > 0) state.recordedChunks.push(event.data);
      });

      recorder.addEventListener('stop', () => {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(state.recordedChunks, { type: mime });
        stream.getTracks().forEach((track) => track.stop());
        state.recordingStream = null;
        el.micBtn.classList.remove('is-recording');
        el.micBtn.textContent = t().micStart;
        if (blob.size > 0) loadBlob(blob, 'micro-local.webm');
      });

      recorder.start();
      el.micBtn.classList.add('is-recording');
      el.micBtn.textContent = copy.micStop;
    } catch {
      setStatus(copy.micDenied, 0, true);
    }
  });
}

el.sdhCheckbox.addEventListener('change', renderSubtitlesFromChunks);

el.runBtn.addEventListener('click', () => {
  if (!state.audioSamples || state.isBusy) return;
  const copy = t();
  state.isBusy = true;
  el.runBtn.disabled = true;
  el.runBtn.textContent = copy.runningBtn;
  startElapsedTimer();
  setStatus(copy.statusLoading(state.activeBackend ? backendLabel(state.activeBackend) : 'local'), 5, false);

  // Clone buffer so replay/model-switch keeps state.audioSamples intact.
  const audioCopy = new Float32Array(state.audioSamples);
  worker.postMessage(
    {
      type: 'transcribe',
      audio: audioCopy,
      modelKey: el.modelSelect.value,
      language: el.languageSelect.value,
    },
    [audioCopy.buffer]
  );
});

el.clearBtn.addEventListener('click', clearMemory);

el.srtEditor.addEventListener('input', updateComplianceUI);

document.querySelectorAll('[data-cue]').forEach((btn) => {
  btn.addEventListener('click', () => insertCueAtCursor(btn.dataset.cue));
});

el.copyBtn.addEventListener('click', async () => {
  if (!el.srtEditor.value.trim()) return;
  try {
    await navigator.clipboard.writeText(el.srtEditor.value);
    const prev = el.copyBtn.textContent;
    el.copyBtn.textContent = t().copiedBtn;
    window.setTimeout(() => {
      el.copyBtn.textContent = prev;
    }, 1500);
  } catch {
    el.srtEditor.select();
  }
});

el.dlSrtBtn.addEventListener('click', () => {
  if (!el.srtEditor.value.trim()) return;
  downloadText(el.srtEditor.value, 'sous_titres_sdh.srt', 'application/x-subrip;charset=utf-8');
});

el.dlVttBtn.addEventListener('click', () => {
  if (!el.srtEditor.value.trim()) return;
  const vtt = srtToVtt(el.srtEditor.value);
  downloadText(vtt, 'sous_titres_sdh.vtt', 'text/vtt;charset=utf-8');
});

// Probe available compute backend on startup without downloading any weights.
applyLanguage('fr');
worker.postMessage({ type: 'probe' });
