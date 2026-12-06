'use strict';

const { ramp, byCount, clamp } = require('../mathUtils');
const { similarity } = require('../codeAnalyzer');

// Looks at run/submit results: the same error again and again, or many failures in a row.
// (Same spirit as the Error Quotient, but it also covers wrong answers and time limits.)
function scoreRuns({ runs, now, cfg }) {
  const c = cfg.run;
  const empty = { score: 0, reasons: [], details: { failStreak: 0, sameSignature: 0, sameCompileError: 0, tleStreak: 0 } };
  if (!runs.length) return empty;

  const last = runs[runs.length - 1];
  if (last.verdict === 'Accepted') return empty;

  let failStreak = 0;
  for (let i = runs.length - 1; i >= 0 && runs[i].verdict !== 'Accepted'; i--) failStreak++;

  let sameSignature = 0;
  for (let i = runs.length - 1; i >= 0 && runs[i].sig === last.sig; i--) sameSignature++;

  let tleStreak = 0;
  for (let i = runs.length - 1; i >= 0 && runs[i].verdict === 'Time Limit Exceeded'; i--) tleStreak++;

  const same = byCount(c.sameSignature, sameSignature);
  const streak = ramp(failStreak, c.failStreak.start, c.failStreak.full) * c.failStreak.max;
  let score = Math.max(same, streak);

  const reasons = [];
  if (same >= 0.4) {
    reasons.push(
      last.verdict === 'Compile Error'
        ? `Same compile error ${sameSignature} times in a row`
        : `Same failure (${last.verdict}) ${sameSignature} times in a row`
    );
  } else if (streak >= 0.3) {
    reasons.push(`${failStreak} failed runs in a row`);
  }

  // Re-running without really changing the code.
  if (runs.length >= 2) {
    const prev = runs[runs.length - 2];
    if (prev.verdict !== 'Accepted' && prev.codeAnalysis && last.codeAnalysis) {
      if (similarity(prev.codeAnalysis, last.codeAnalysis) >= c.unchangedSimilarity && score > 0) {
        score += c.unchangedRerunBonus;
        reasons.push('Re-ran without changing the code');
      }
    }
  }

  const decay = Math.pow(0.5, Math.max(0, now - last.t) / c.halfLifeMs);
  return {
    score: clamp(score * decay),
    reasons,
    details: {
      failStreak,
      sameSignature,
      sameCompileError: last.verdict === 'Compile Error' ? sameSignature : 0,
      tleStreak,
    },
  };
}

module.exports = { scoreRuns };
