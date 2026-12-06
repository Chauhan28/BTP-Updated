'use strict';

const { ramp, sum, fmtSecs } = require('../mathUtils');

// Looks only at how the student is typing: pauses, deleting, cursor jumping, pasting.
function scoreEditor({ windows, baseline, cfg }) {
  const c = cfg.editor;
  const latest = windows[windows.length - 1];
  if (!latest) return { score: 0, parts: {}, reasons: [], away: false, details: {} };

  const reasons = [];
  const windowSecs = (w) => (w.durationMs || cfg.windowMs) / 1000;

  // 1) Idle time, judged against this student's own typical pause.
  const typical = baseline.typicalPauseMs();
  const idleStart = Math.min(c.idle.maxStartMs, Math.max(c.idle.minStartMs, c.idle.startFactor * typical));
  const idle = ramp(latest.editor.idleMs, idleStart, idleStart + c.idle.fullAfterMs);
  if (idle >= 0.3) {
    reasons.push(`No edits for ${fmtSecs(latest.editor.idleMs)} (their usual pause is about ${fmtSecs(typical)})`);
  }

  // 2) Churn: deleting about as much as they type.
  const churnWin = windows.slice(-c.churn.lookbackWindows);
  const ins = sum(churnWin, (w) => w.editor.insertChars);
  const del = sum(churnWin, (w) => w.editor.deleteChars);
  let churn = 0;
  if (ins + del >= c.churn.minChars) {
    churn = ramp(del / Math.max(ins, 1), c.churn.ratioLow, c.churn.ratioHigh);
    if (churn >= 0.3) reasons.push('Deleting almost as much as they type');
  }

  // 3) Cursor wandering while barely typing.
  const curWin = windows.slice(-c.cursor.lookbackWindows);
  const mins = sum(curWin, windowSecs) / 60;
  let cursor = 0;
  if (mins > 0) {
    const typedPerMin = sum(curWin, (w) => Math.max(0, w.editor.insertChars - w.editor.pasteChars)) / mins;
    const jumpsPerMin = sum(curWin, (w) => w.editor.cursorJumps) / mins;
    if (typedPerMin < c.cursor.maxTypedPerMin) {
      cursor = ramp(jumpsPerMin, c.cursor.jumpsPerMinLow, c.cursor.jumpsPerMinHigh);
      if (cursor >= 0.3) reasons.push('Jumping around the file without typing');
    }
  }

  // 4) Large pastes.
  const pasteChars = sum(windows.slice(-c.paste.lookbackWindows), (w) => w.editor.pasteChars);
  const paste = ramp(pasteChars, c.paste.minChars, c.paste.fullChars);
  if (paste >= 0.3) reasons.push('Large paste into the editor');

  // Away: tab hidden or window unfocused for most of the recent windows.
  const awayWin = windows.slice(-c.away.lookbackWindows);
  const lost = sum(awayWin, (w) => w.editor.focusLostMs);
  const total = sum(awayWin, (w) => (w.durationMs || cfg.windowMs));
  const away = awayWin.length >= 3 && total > 0 && lost / total >= c.away.focusLostFraction;

  const sw = c.subWeights;
  const score = sw.idle * idle + sw.churn * churn + sw.cursor * cursor + sw.paste * paste;

  return {
    score,
    parts: { idle, churn, cursor, paste },
    reasons,
    away,
    details: { typicalPauseMs: typical, idleMs: latest.editor.idleMs },
  };
}

module.exports = { scoreEditor };
