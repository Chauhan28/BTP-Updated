'use strict';

const defaultConfig = require('./stuckConfig');
const { clamp, round2 } = require('./mathUtils');
const { SessionBaseline } = require('./baseline');
const { analyzeCode, similarity } = require('./codeAnalyzer');
const { scoreEditor } = require('./scorers/editorScorer');
const { scoreCode } = require('./scorers/codeScorer');
const { scoreRuns } = require('./scorers/runScorer');
const { scoreContext } = require('./scorers/contextScorer');
const { scoreVideo } = require('./scorers/videoScorer');

const GRADED = new Set([
  'Accepted', 'Wrong Answer', 'Compile Error', 'Runtime Error',
  'Time Limit Exceeded', 'Memory Limit Exceeded',
]);

// "solution.cpp:12:5: error: 'x' was not declared" -> "error: '_' was not declared"
// so the same kind of error counts as the same error.
function normalizeCompilerMessage(stderr) {
  const lines = String(stderr || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const line = lines.find((l) => /error/i.test(l)) || lines[0] || '';
  return line
    .replace(/^\S+?:\d+(?::\d+)?:\s*/, '')
    .replace(/'[^']*'/g, "'_'")
    .replace(/`[^`]*'/g, "'_'")
    .replace(/\d+/g, '#')
    .replace(/\s+/g, ' ')
    .slice(0, 120);
}

function makeSignature(evt) {
  if (evt.verdict === 'Compile Error') return `CE:${normalizeCompilerMessage(evt.stderr)}`;
  return `${evt.verdict}:${evt.caseNum ?? '?'}`;
}

/**
 * One StuckDetector per student session. It keeps everything in memory
 * (no database yet) and is driven by three kinds of events:
 *   ingestWindow()    - a 5 s summary of typing, the code, and optional webcam metrics
 *   ingestRunResult() - the verdict of a Run or Submit
 *   ingestManualStuck() - the "I'm stuck" button
 * Each call returns the current "stuck_state" message to send to the browser.
 */
class StuckDetector {
  constructor({ sessionId, problemId = null, difficulty = null, config = defaultConfig, now = Date.now } = {}) {
    this.sessionId = sessionId;
    this.problemId = problemId;
    this.difficulty = difficulty;
    this.cfg = config;
    this.now = now;

    this.startedAt = now();
    this.baseline = new SessionBaseline(config);
    this.windows = [];
    this.snapshots = [];
    this.runs = [];
    this.videoWindows = [];
    this.latestCode = null;

    this.state = 'working';
    this.counters = { likely: 0, stuck: 0, calm: 0 };
    this.progressFlag = false;
    this.solved = false;
    this.manualUntil = 0;
    this.nudgeCooldownUntil = 0;
    this.seq = 0;
    this.last = null;
  }

  // ---- events -----------------------------------------------------------

  ingestWindow(win) {
    const c = this.cfg;
    const t = this.now();

    this.windows.push(win);
    if (this.windows.length > c.historyWindows) this.windows.shift();
    this.baseline.observeEditor(win.editor);

    if (typeof win.code === 'string') this._observeCode(win.code, t);

    if (win.video) {
      // Learn the calm-time baseline only while the NON-video score is low, so
      // tense frames during a stuck stretch never become "normal" for this student.
      const calm = (this.state === 'working' || this.state === 'thinking')
        && (this.last ? this.last.rawScore : 0) < c.thresholds.thinking;
      const faceOk = (Number.isFinite(win.video.coverage) ? win.video.coverage : 1) >= c.video.minCoverage;
      if (calm && faceOk) this.baseline.observeVideo(win.video);
      this.videoWindows.push(win.video);
      if (this.videoWindows.length > 12) this.videoWindows.shift();
    }

    const e = win.editor;
    const typed = Math.max(0, e.insertChars - e.pasteChars);
    if (typed >= c.progress.minTypedChars && e.insertChars - e.deleteChars >= c.progress.minNetChars) {
      this.progressFlag = true;
    }

    return this._evaluate(true);
  }

  ingestRunResult(evt) {
    if (!GRADED.has(evt.verdict)) return this.last || this._evaluate(false);

    const prev = this.runs[this.runs.length - 1];
    const run = {
      t: this.now(),
      verdict: evt.verdict,
      sig: makeSignature(evt),
      passed: Number.isFinite(evt.totalPassed) ? evt.totalPassed : null,
      codeAnalysis: this.latestCode,
    };
    this.runs.push(run);
    if (this.runs.length > this.cfg.runHistory) this.runs.shift();

    if (run.verdict === 'Accepted') {
      this.solved = true;
    } else if (prev && prev.verdict !== 'Accepted') {
      const gotPastCompile = prev.verdict === 'Compile Error' && run.verdict !== 'Compile Error';
      const morePassed = run.passed !== null && prev.passed !== null && run.passed > prev.passed;
      if (gotPastCompile || morePassed) this.progressFlag = true;
    }
    return this._evaluate(false);
  }

  ingestManualStuck() {
    this.manualUntil = this.now() + this.cfg.nudge.manualHoldMs;
    return this._evaluate(false);
  }

  // Call this when the UI actually shows a nudge/hint. Starts the cooldown and
  // makes the detector re-confirm "stuck" before the next one.
  markNudgeShown() {
    this.nudgeCooldownUntil = this.now() + this.cfg.nudge.cooldownMs;
    this.manualUntil = 0;
    this.counters = { likely: 0, stuck: 0, calm: 0 };
    if (this.state === 'likely_stuck' || this.state === 'stuck') this.state = 'thinking';
    return this._evaluate(false);
  }

  snapshot() {
    return this.last || this._evaluate(false);
  }

  // ---- internals --------------------------------------------------------

  _observeCode(code, t) {
    const analysis = analyzeCode(code);
    if (!this.latestCode || analysis.hash !== this.latestCode.hash) {
      this.snapshots.push({ t, analysis });
      if (this.snapshots.length > this.cfg.snapshotHistory) this.snapshots.shift();
    }
    this.latestCode = analysis;
  }

  _evaluate(tick) {
    const c = this.cfg;
    const now = this.now();
    const elapsed = now - this.startedAt;

    const editor = scoreEditor({ windows: this.windows, baseline: this.baseline, cfg: c });
    const code = scoreCode({
      latest: this.latestCode, snapshots: this.snapshots, windows: this.windows,
      elapsedMs: elapsed, now, cfg: c,
    });
    const run = scoreRuns({ runs: this.runs, now, cfg: c });
    const context = scoreContext({ elapsedMs: elapsed, difficulty: this.difficulty, cfg: c });
    const video = scoreVideo({ videoWindows: this.videoWindows, baseline: this.baseline, cfg: c });

    const w = c.weights;
    const rawScore = clamp(w.editor * editor.score + w.code * code.score + w.run * run.score + w.context * context.score);
    const boost = video.usable && rawScore >= c.video.minBaseScore ? c.video.maxBoost * video.score : 0;
    let score = clamp(rawScore + boost);

    const groups = [editor.score, code.score, run.score];
    const activeGroups = groups.filter((s) => s >= c.agreement.activeGroupLevel).length;
    const strongSingle = groups.some((s) => s >= c.agreement.strongSingleLevel);
    const eligible = activeGroups >= c.agreement.minActiveGroups || strongSingle;

    const manual = now < this.manualUntil;
    const T = c.thresholds;
    const S = c.sustain;
    let next = this.state;

    if (this.solved) {
      next = 'solved';
      this.counters = { likely: 0, stuck: 0, calm: 0 };
    } else if (manual) {
      next = 'stuck';
      score = 1;
    } else if (editor.away) {
      next = 'away';
      this.counters = { likely: 0, stuck: 0, calm: 0 };
      this.progressFlag = false;
    } else if (elapsed < c.warmupMs) {
      next = 'working';
      this.progressFlag = false;
    } else if (this.progressFlag) {
      next = 'working';
      this.counters = { likely: 0, stuck: 0, calm: 0 };
      this.progressFlag = false;
    } else {
      if (tick) {
        this.counters.likely = score >= T.likelyStuck && eligible ? this.counters.likely + 1 : 0;
        this.counters.stuck = score >= T.stuck && eligible ? this.counters.stuck + 1 : 0;
        this.counters.calm = score < T.exit ? this.counters.calm + 1 : 0;
      }
      const wasStuckish = this.state === 'likely_stuck' || this.state === 'stuck';

      if (this.counters.stuck >= S.stuckWindows) next = 'stuck';
      else if (this.counters.likely >= S.likelyStuckWindows) next = this.state === 'stuck' ? 'stuck' : 'likely_stuck';
      else if (wasStuckish) {
        // Hysteresis: stay put until the score has been low for a few windows.
        if (this.counters.calm >= S.exitWindows) next = score >= T.thinking ? 'thinking' : 'working';
      } else {
        next = score >= T.thinking ? 'thinking' : 'working';
      }
    }
    this.state = next;

    const stuckish = next === 'likely_stuck' || next === 'stuck';
    const shouldNudge = stuckish && (manual || now >= this.nudgeCooldownUntil);

    const reasons = [
      ...(manual ? ['The student pressed "I\'m stuck"'] : []),
      ...run.reasons, ...code.reasons, ...editor.reasons, ...context.reasons, ...video.reasons,
    ].slice(0, 5);

    this.seq += 1;
    this.last = {
      type: 'stuck_state',
      seq: this.seq,
      t: now,
      state: next,
      score: round2(score),
      rawScore: round2(rawScore),
      shouldNudge,
      stuckType: stuckish ? this._stuckType(run, code) : null,
      manual,
      signals: {
        editor: round2(editor.score),
        code: round2(code.score),
        run: round2(run.score),
        context: round2(context.score),
        video: video.usable ? round2(video.score) : null,
      },
      reasons,
    };
    return this.last;
  }

  // A rough guess at WHAT the student is stuck on, so the hint engine can pick a style.
  _stuckType(run, code) {
    if (run.details.sameCompileError >= 2) return 'syntax';
    if (run.details.tleStreak >= 2) return 'performance';
    if (run.score >= 0.4) return 'bug';
    if (code.details.isStub) return 'approach';
    return 'unknown';
  }
}

module.exports = { StuckDetector, normalizeCompilerMessage };
