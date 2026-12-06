'use strict';

const { median } = require('./mathUtils');

// Per-session baselines, so a slow typist is not mistaken for a stuck one.
// (No database yet: this lives only as long as the session does.)
class SessionBaseline {
  constructor(cfg) {
    this.cfg = cfg;
    this.pauses = [];
    this.video = {};      // metric -> { n, mean, m2 } (Welford)
    this.videoWindows = 0;
  }

  observeEditor(e) {
    const b = this.cfg.editor.baseline;
    if (e.keystrokes >= b.activeMinKeystrokes && e.maxPauseMs > 0) {
      this.pauses.push(e.maxPauseMs);
      if (this.pauses.length > b.maxSamples) this.pauses.shift();
    }
  }

  typicalPauseMs() {
    const b = this.cfg.editor.baseline;
    return this.pauses.length >= b.minSamples ? median(this.pauses) : b.defaultPauseMs;
  }

  observeVideo(v) {
    // The baseline is learned from the first few calm windows, then frozen,
    // so it cannot slowly drift towards "stressed is normal".
    if (this.videoWindows >= this.cfg.video.calibrationWindows) return;
    let used = false;
    for (const metric of Object.keys(this.cfg.video.directions)) {
      const x = v[metric];
      if (!Number.isFinite(x)) continue;
      const s = (this.video[metric] ||= { n: 0, mean: 0, m2: 0 });
      s.n += 1;
      const d = x - s.mean;
      s.mean += d / s.n;
      s.m2 += d * (x - s.mean);
      used = true;
    }
    if (used) this.videoWindows += 1;
  }

  // z-score of `value` against this student's own calm-time baseline.
  videoZ(metric, value) {
    const s = this.video[metric];
    if (!s || s.n < this.cfg.video.baselineSamples) return null;
    const variance = s.n > 1 ? s.m2 / (s.n - 1) : 0;
    const std = Math.max(Math.sqrt(variance), Math.abs(s.mean) * 0.1, 1e-3);
    return (value - s.mean) / std;
  }
}

module.exports = { SessionBaseline };
