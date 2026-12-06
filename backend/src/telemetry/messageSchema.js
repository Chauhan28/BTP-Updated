'use strict';

// Hand-written validation (no extra dependency). Every number is clamped, every
// string is length-limited, so one bad client cannot poison a session.

const MAX_CODE_CHARS = 100_000;
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const VIDEO_METRICS = ['blinkRate', 'eyeMovement', 'browTension', 'jawTension', 'headMotion', 'loadEstimate'];

const num = (v, min, max, def = 0) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : undefined);
const fail = (code, message) => ({ ok: false, code, message });

function parseEditor(e) {
  if (!e || typeof e !== 'object') return null;
  return {
    keystrokes: num(e.keystrokes, 0, 100_000),
    insertChars: num(e.insertChars, 0, 1_000_000),
    deleteChars: num(e.deleteChars, 0, 1_000_000),
    pasteChars: num(e.pasteChars, 0, 1_000_000),
    cursorJumps: num(e.cursorJumps, 0, 10_000),
    idleMs: num(e.idleMs, 0, 6 * 3600_000),
    maxPauseMs: num(e.maxPauseMs, 0, 6 * 3600_000),
    focusLostMs: num(e.focusLostMs, 0, 60_000),
  };
}

// Webcam metrics: optional, numbers only. Raw video never reaches the server.
function parseVideo(v) {
  if (!v || typeof v !== 'object') return undefined;
  const out = { coverage: num(v.coverage, 0, 1, 1) };
  for (const m of VIDEO_METRICS) if (Number.isFinite(v[m])) out[m] = num(v[m], -1e6, 1e6);
  return out;
}

function parseMessage(raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return fail('bad_json', 'Message is not valid JSON');
  }
  if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
    return fail('bad_message', 'Message needs a string "type"');
  }

  switch (msg.type) {
    case 'hello': {
      if (typeof msg.sessionId !== 'string' || !ID_RE.test(msg.sessionId)) {
        return fail('bad_session', 'sessionId must be 8-64 characters of letters, digits, _ or -');
      }
      return {
        ok: true,
        msg: {
          type: 'hello',
          sessionId: msg.sessionId,
          problemId: msg.problemId == null ? null : String(msg.problemId).slice(0, 64),
          difficulty: str(msg.difficulty, 16) ?? null,
          language: str(msg.language, 16) ?? 'cpp',
        },
      };
    }

    case 'window': {
      const editor = parseEditor(msg.editor);
      if (!editor) return fail('bad_window', 'window needs an "editor" object');
      let code;
      if (msg.code !== undefined) {
        if (typeof msg.code !== 'string') return fail('bad_window', '"code" must be a string');
        if (msg.code.length > MAX_CODE_CHARS) return fail('code_too_large', `Code over ${MAX_CODE_CHARS} characters`);
        code = msg.code;
      }
      return {
        ok: true,
        msg: {
          type: 'window',
          seq: num(msg.seq, 0, Number.MAX_SAFE_INTEGER, 0),
          durationMs: num(msg.durationMs, 100, 60_000, 5000),
          editor,
          code,
          video: parseVideo(msg.video),
        },
      };
    }

    case 'run_result':
      return {
        ok: true,
        msg: {
          type: 'run_result',
          kind: msg.kind === 'submit' ? 'submit' : 'run',
          verdict: str(msg.verdict, 40) ?? '',
          caseNum: msg.caseNum == null ? null : String(msg.caseNum).slice(0, 16),
          totalPassed: Number.isFinite(msg.totalPassed) ? msg.totalPassed : undefined,
          totalCases: Number.isFinite(msg.totalCases) ? msg.totalCases : undefined,
          stderr: str(msg.stderr, 2000) ?? '',
        },
      };

    case 'manual_stuck':
    case 'nudge_shown':
    case 'ping':
      return { ok: true, msg: { type: msg.type } };

    default:
      return fail('unknown_type', `Unknown message type "${msg.type}"`);
  }
}

module.exports = { parseMessage, MAX_CODE_CHARS };
