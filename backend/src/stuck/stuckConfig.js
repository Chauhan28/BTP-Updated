'use strict';

/**
 * Every number in this file is a STARTING GUESS, not a value taken from a paper.
 * Tune them with pilot data (see the "how are the rules agreed" steps).
 * Keeping them here means no scorer needs to change when you tune.
 */
module.exports = {
  windowMs: 5000,          // the browser sends one summary per window
  warmupMs: 30_000,        // never judge in the first 30 s
  historyWindows: 48,      // 4 minutes of windows kept per session
  snapshotHistory: 48,
  runHistory: 20,

  // Weights add up to more than 1 on purpose: one strong signal can reach the
  // threshold by itself, but the agreement rule below still protects against it.
  weights: { editor: 0.45, code: 0.3, run: 0.45, context: 0.1 },

  thresholds: {
    thinking: 0.2,
    likelyStuck: 0.35,
    stuck: 0.6,
    exit: 0.2,             // score must fall below this to leave likely_stuck / stuck
  },

  // How many consecutive 5 s windows the score must stay high.
  sustain: { likelyStuckWindows: 6, stuckWindows: 12, exitWindows: 3 },

  // At least `minActiveGroups` of editor / code / run must be >= activeGroupLevel,
  // unless one of them alone is >= strongSingleLevel.
  agreement: { activeGroupLevel: 0.3, minActiveGroups: 2, strongSingleLevel: 0.9 },

  // A window with this much real typing counts as progress and resets the state.
  progress: { minTypedChars: 20, minNetChars: 10 },

  nudge: { cooldownMs: 90_000, manualHoldMs: 120_000 },

  editor: {
    subWeights: { idle: 0.6, churn: 0.2, cursor: 0.1, paste: 0.1 },
    // Per-session baseline: this student's own typical pause.
    baseline: { defaultPauseMs: 10_000, minSamples: 5, maxSamples: 40, activeMinKeystrokes: 3 },
    idle: { startFactor: 3, minStartMs: 15_000, maxStartMs: 60_000, fullAfterMs: 60_000 },
    churn: { lookbackWindows: 12, minChars: 20, ratioLow: 0.8, ratioHigh: 1.5 },
    cursor: { lookbackWindows: 12, maxTypedPerMin: 30, jumpsPerMinLow: 8, jumpsPerMinHigh: 24 },
    paste: { lookbackWindows: 24, minChars: 150, fullChars: 600 },
    away: { lookbackWindows: 6, focusLostFraction: 0.5 },
  },

  code: {
    stub: { maxStatements: 2, graceMs: 45_000, fullAfterMs: 150_000 },
    // Lots of editing, but the code is almost the same as 2 minutes ago.
    spin: { lookbackWindows: 24, minEditChars: 100, simLow: 0.92, simHigh: 0.99 },
  },

  run: {
    sameSignature: [0, 0, 0.4, 0.7, 1.0],            // index = repeats in a row
    failStreak: { start: 2, full: 7, max: 0.9 },
    unchangedRerunBonus: 0.2,
    unchangedSimilarity: 0.97,
    halfLifeMs: 240_000,
  },

  context: {
    expectedMs: { easy: 10 * 60_000, medium: 25 * 60_000, hard: 45 * 60_000, default: 20 * 60_000 },
  },

  // Webcam metrics are a weak modifier: they can only add a little on top of a
  // score that is already above minBaseScore. They can never trigger on their own.
  video: {
    enabled: true,
    maxBoost: 0.15,
    minBaseScore: 0.25,
    minCoverage: 0.5,        // fraction of frames with a detected face
    recentWindows: 3,
    baselineSamples: 6,      // windows needed before z-scores are trusted
    calibrationWindows: 12,  // baseline is learned from the first 12 calm windows (60 s), then frozen
    zStart: 0.5,
    zFull: 2.5,
    // +1: higher value = more load. 'abs': a big change either way counts.
    directions: {
      blinkRate: 'abs',
      eyeMovement: 1,
      browTension: 1,
      jawTension: 1,
      headMotion: 1,
      loadEstimate: 1,
    },
  },
};
