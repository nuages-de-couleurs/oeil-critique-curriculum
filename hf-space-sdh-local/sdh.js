/**
 * Pure ES module for SDH subtitle formatting, wrapping, proportional splitting,
 * SRT <-> VTT conversion, and compliance checks (no DOM globals).
 *
 * Association Nuages de Couleurs (RNA W763012103) — CC BY-SA 4.0
 */

export const DEFAULT_MAX_CHARS = 42;
export const DEFAULT_MAX_LINES = 2;

/**
 * Format seconds as SRT (HH:MM:SS,mmm) or WebVTT (HH:MM:SS.mmm).
 * @param {number} seconds
 * @param {boolean} [isVtt=false]
 * @returns {string}
 */
export function formatTimestamp(seconds, isVtt = false) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const totalMs = Math.round(safe * 1000);
  const hours = Math.floor(totalMs / 3_600_000);
  const remH = totalMs % 3_600_000;
  const minutes = Math.floor(remH / 60_000);
  const remM = remH % 60_000;
  const secs = Math.floor(remM / 1000);
  const ms = remM % 1000;

  const pad2 = (n) => String(n).padStart(2, '0');
  const pad3 = (n) => String(n).padStart(3, '0');
  const sep = isVtt ? '.' : ',';
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(secs)}${sep}${pad3(ms)}`;
}

/**
 * Wrap normalized text onto lines of at most maxChars characters on word boundaries
 * without ever dropping a word. (A single word longer than maxChars stays intact on its line.)
 * @param {string} text
 * @param {number} [maxChars=42]
 * @returns {string[]}
 */
export function wrapLines(text, maxChars = DEFAULT_MAX_CHARS) {
  const normalized = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const limit = Math.max(8, maxChars);

  const words = normalized.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }
    if (current.length + 1 + word.length <= limit) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Split a single timed segment into one or more sequential SDH-compliant cues
 * using proportional timestamps so no word is ever truncated.
 * @param {number} start
 * @param {number} end
 * @param {string} text
 * @param {{ sdhMode?: boolean, maxChars?: number, maxLines?: number }} [options]
 * @returns {Array<{ start: number, end: number, lines: string[], text: string }>}
 */
export function splitIntoSdhCues(start, end, text, options = {}) {
  const {
    sdhMode = true,
    maxChars = DEFAULT_MAX_CHARS,
    maxLines = DEFAULT_MAX_LINES,
  } = options;

  const cleanText = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!cleanText) return [];

  const safeStart = Number.isFinite(start) ? Math.max(0, start) : 0;
  const safeEnd = Number.isFinite(end) && end > safeStart ? end : safeStart + 2.5;

  if (!sdhMode) {
    return [{ start: safeStart, end: safeEnd, lines: [cleanText], text: cleanText }];
  }

  const lines = wrapLines(cleanText, maxChars);
  if (lines.length <= maxLines) {
    return [{ start: safeStart, end: safeEnd, lines, text: lines.join('\n') }];
  }

  // Group wrapped lines into balanced chunks of at most maxLines lines.
  const cueGroups = [];
  for (let i = 0; i < lines.length; i += maxLines) {
    cueGroups.push(lines.slice(i, i + maxLines));
  }

  // Rebalance final single-line orphan if possible without violating maxLines.
  if (
    cueGroups.length >= 2 &&
    cueGroups[cueGroups.length - 1].length === 1 &&
    maxLines >= 2
  ) {
    const prev = cueGroups[cueGroups.length - 2];
    const last = cueGroups[cueGroups.length - 1];
    if (prev.length === maxLines) {
      last.unshift(prev.pop());
    }
  }

  const weights = cueGroups.map((group) =>
    Math.max(1, group.join(' ').replace(/\s+/g, '').length)
  );
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const duration = safeEnd - safeStart;

  const cues = [];
  let cursor = safeStart;
  for (let i = 0; i < cueGroups.length; i++) {
    const isLast = i === cueGroups.length - 1;
    const sliceDur = duration * (weights[i] / totalWeight);
    const cueEnd = isLast ? safeEnd : Math.min(safeEnd, cursor + Math.max(0.25, sliceDur));
    const finalEnd = cueEnd <= cursor ? cursor + 0.25 : cueEnd;
    cues.push({
      start: cursor,
      end: finalEnd,
      lines: cueGroups[i],
      text: cueGroups[i].join('\n'),
    });
    cursor = finalEnd;
  }

  // Clamp last end strictly monotonically if short duration pushed earlier cues past safeEnd.
  for (let i = 1; i < cues.length; i++) {
    if (cues[i].start < cues[i - 1].end) {
      cues[i].start = cues[i - 1].end;
    }
    if (cues[i].end <= cues[i].start) {
      cues[i].end = cues[i].start + 0.25;
    }
  }

  return cues;
}

/**
 * Build SRT, WebVTT, normalized cue list, and SDH compliance summary from Whisper chunks.
 * @param {Array<{ timestamp?: [number|null, number|null], text?: string }>} chunks
 * @param {{ sdhMode?: boolean, maxChars?: number, maxLines?: number }} [options]
 */
export function buildSubtitles(chunks, options = {}) {
  const {
    sdhMode = true,
    maxChars = DEFAULT_MAX_CHARS,
    maxLines = DEFAULT_MAX_LINES,
  } = options;

  const rawChunks = Array.isArray(chunks) ? chunks : [];
  const cues = [];
  let lastEnd = 0;

  for (const chunk of rawChunks) {
    const ts = Array.isArray(chunk?.timestamp) ? chunk.timestamp : [lastEnd, lastEnd + 3.0];
    let start = ts[0] === null || ts[0] === undefined || !Number.isFinite(ts[0]) ? lastEnd : Number(ts[0]);
    if (start < lastEnd) start = lastEnd;
    let end =
      ts[1] === null || ts[1] === undefined || !Number.isFinite(ts[1]) ? start + 3.0 : Number(ts[1]);
    if (end <= start) end = start + 1.5;

    const split = splitIntoSdhCues(start, end, chunk?.text ?? '', {
      sdhMode,
      maxChars,
      maxLines,
    });
    for (const cue of split) {
      cues.push(cue);
      lastEnd = cue.end;
    }
  }

  const srtBlocks = cues.map(
    (cue, idx) =>
      `${idx + 1}\n${formatTimestamp(cue.start, false)} --> ${formatTimestamp(cue.end, false)}\n${cue.text}`
  );
  const vttBlocks = cues.map(
    (cue) =>
      `${formatTimestamp(cue.start, true)} --> ${formatTimestamp(cue.end, true)}\n${cue.text}`
  );

  const srt = srtBlocks.length ? `${srtBlocks.join('\n\n')}\n` : '';
  const vtt = vttBlocks.length ? `WEBVTT\n\n${vttBlocks.join('\n\n')}\n` : 'WEBVTT\n';

  let maxLineLen = 0;
  let violations = 0;
  for (const cue of cues) {
    const tooManyLines = cue.lines.length > maxLines;
    const tooLong = cue.lines.some((line) => line.length > maxChars);
    for (const line of cue.lines) {
      if (line.length > maxLineLen) maxLineLen = line.length;
    }
    if (tooManyLines || tooLong) violations += 1;
  }

  return {
    srt,
    vtt,
    cues,
    stats: {
      cueCount: cues.length,
      maxLineLen,
      violations,
      compliant: violations === 0,
    },
  };
}

const TIMESTAMP_LINE_RE =
  /^(\d{2,}:\d{2}:\d{2})[,.](\d{3})\s*-->\s*(\d{2,}:\d{2}:\d{2})[,.](\d{3})(.*)$/;

/**
 * Convert edited SRT text into valid WebVTT preserving all educator edits.
 * @param {string} srtText
 * @returns {string}
 */
export function srtToVtt(srtText) {
  const normalized = String(srtText ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  if (!normalized) return 'WEBVTT\n';

  const blocks = normalized.split(/\n{2,}/);
  const vttBlocks = [];

  for (const rawBlock of blocks) {
    const lines = rawBlock.split('\n');
    const cleanLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (i === 0 && /^\d+$/.test(line.trim()) && lines[1] && TIMESTAMP_LINE_RE.test(lines[1].trim())) {
        continue;
      }
      const match = line.trim().match(TIMESTAMP_LINE_RE);
      if (match) {
        const [, sTime, sMs, eTime, eMs, rest] = match;
        cleanLines.push(`${sTime}.${sMs} --> ${eTime}.${eMs}${rest}`);
      } else {
        cleanLines.push(line);
      }
    }

    if (cleanLines.length > 0 && cleanLines.some((l) => l.trim() !== '')) {
      vttBlocks.push(cleanLines.join('\n'));
    }
  }

  return vttBlocks.length ? `WEBVTT\n\n${vttBlocks.join('\n\n')}\n` : 'WEBVTT\n';
}

/**
 * Inspect edited SRT text for SDH readability compliance (line length & line count).
 * @param {string} srtText
 * @param {number} [maxChars=42]
 * @param {number} [maxLines=2]
 * @returns {{ cueCount: number, violations: number, maxLineLen: number, compliant: boolean }}
 */
export function checkSdhCompliance(srtText, maxChars = DEFAULT_MAX_CHARS, maxLines = DEFAULT_MAX_LINES) {
  const normalized = String(srtText ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  if (!normalized) {
    return { cueCount: 0, violations: 0, maxLineLen: 0, compliant: true };
  }

  const blocks = normalized.split(/\n{2,}/);
  let cueCount = 0;
  let violations = 0;
  let maxLineLen = 0;

  for (const rawBlock of blocks) {
    const lines = rawBlock.split('\n');
    const tsIdx = lines.findIndex((l) => TIMESTAMP_LINE_RE.test(l.trim()));
    if (tsIdx === -1) continue;

    cueCount += 1;
    const textLines = lines.slice(tsIdx + 1).filter((l) => l.length > 0);
    const tooManyLines = textLines.length > maxLines;
    let tooLong = false;
    for (const line of textLines) {
      if (line.length > maxLineLen) maxLineLen = line.length;
      if (line.length > maxChars) tooLong = true;
    }
    if (tooManyLines || tooLong) violations += 1;
  }

  return {
    cueCount,
    violations,
    maxLineLen,
    compliant: violations === 0,
  };
}
