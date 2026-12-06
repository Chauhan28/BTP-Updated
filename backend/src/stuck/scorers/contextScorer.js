'use strict';

const { ramp, fmtSecs } = require('../mathUtils');

// Time on the problem compared with what is normal for its difficulty.
function scoreContext({ elapsedMs, difficulty, cfg }) {
  const table = cfg.context.expectedMs;
  const key = String(difficulty || '').toLowerCase();
  const expected = table[key] ?? table.default;
  const score = ramp(elapsedMs, expected, expected * 2);
  const reasons = score >= 0.3
    ? [`${fmtSecs(elapsedMs)} on this problem (typical for ${key || 'this level'}: ${fmtSecs(expected)})`]
    : [];
  return { score, reasons, details: { expectedMs: expected } };
}

module.exports = { scoreContext };
