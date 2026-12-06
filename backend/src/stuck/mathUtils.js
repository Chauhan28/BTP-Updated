'use strict';

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

// 0 at or below `lo`, 1 at or above `hi`, straight line in between.
const ramp = (x, lo, hi) => (hi <= lo ? (x >= hi ? 1 : 0) : clamp((x - lo) / (hi - lo)));

const sum = (arr, fn = (x) => x) => arr.reduce((s, x) => s + fn(x), 0);
const mean = (arr) => (arr.length ? sum(arr) / arr.length : 0);

const median = (arr) => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Look up a score by a count, using the last entry for anything larger.
const byCount = (table, n) => table[Math.min(Math.max(n, 0), table.length - 1)];

const fmtSecs = (ms) => {
  const s = Math.round(ms / 1000);
  return s >= 120 ? `${Math.round(s / 60)} min` : `${s}s`;
};

const round2 = (x) => Math.round(x * 100) / 100;

module.exports = { clamp, ramp, sum, mean, median, byCount, fmtSecs, round2 };
