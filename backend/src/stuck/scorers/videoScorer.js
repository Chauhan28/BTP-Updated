'use strict';

const { ramp, mean } = require('../mathUtils');

// Webcam metrics are optional and only ever a weak modifier. Each metric is
// compared with THIS student's own calm-time baseline (z-score), so there are
// no fixed "stressed face" thresholds.
function scoreVideo({ videoWindows, baseline, cfg }) {
  const v = cfg.video;
  const none = { score: 0, usable: false, reasons: [], details: {} };
  if (!v.enabled || !videoWindows.length) return none;

  const good = videoWindows
    .slice(-v.recentWindows)
    .filter((w) => (Number.isFinite(w.coverage) ? w.coverage : 1) >= v.minCoverage);
  if (good.length < 2) return none;

  const zs = {};
  for (const [metric, dir] of Object.entries(v.directions)) {
    const vals = good.map((w) => w[metric]).filter(Number.isFinite);
    if (!vals.length) continue;
    const z = baseline.videoZ(metric, mean(vals));
    if (z === null) continue;
    zs[metric] = dir === 'abs' ? Math.abs(z) : z * dir;
  }
  const list = Object.values(zs);
  if (!list.length) return none;

  const score = ramp(mean(list), v.zStart, v.zFull);
  const reasons = score >= 0.3 ? ['Face and eye signals are above this student\'s own calm baseline'] : [];
  return { score, usable: true, reasons, details: { z: zs } };
}

module.exports = { scoreVideo };
