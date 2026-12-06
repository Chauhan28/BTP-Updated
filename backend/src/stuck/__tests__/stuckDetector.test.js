'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { StuckDetector } = require('..');

const STUB = 'class Solution { public: vector<int> twoSum(vector<int>& nums, int target) { } };';
const REAL = `class Solution { public:
  vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int,int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
      int need = target - nums[i];
      if (seen.count(need)) return {seen[need], i};
      seen[nums[i]] = i;
    }
    return {};
  } };`;

function makeSession(opts = {}) {
  let t = 1_000_000;
  const d = new StuckDetector({ sessionId: 'test', difficulty: 'easy', now: () => t, ...opts });
  const ed = (o = {}) => ({
    keystrokes: 0, insertChars: 0, deleteChars: 0, pasteChars: 0,
    cursorJumps: 0, idleMs: 0, maxPauseMs: 0, focusLostMs: 0, ...o,
  });
  return {
    d,
    advance: (ms) => { t += ms; },
    // one 5 s window
    win(editor = {}, extra = {}) {
      t += 5000;
      return d.ingestWindow({ durationMs: 5000, editor: ed(editor), ...extra });
    },
    run(verdict, extra = {}) { return d.ingestRunResult({ verdict, ...extra }); },
  };
}

test('steady typing never looks stuck', () => {
  const s = makeSession();
  for (let i = 0; i < 40; i++) {
    const r = s.win(
      { keystrokes: 25, insertChars: 30, deleteChars: 2, idleMs: 400, maxPauseMs: 900 },
      i === 0 ? { code: REAL } : {}
    );
    assert.equal(r.state, 'working');
    assert.equal(r.shouldNudge, false);
  }
});

test('empty solution + long silence becomes likely_stuck (approach)', () => {
  const s = makeSession();
  let r;
  for (let i = 0; i < 60; i++) {
    r = s.win({ idleMs: (i + 1) * 5000 }, i === 0 ? { code: STUB } : {});
  }
  assert.ok(['likely_stuck', 'stuck'].includes(r.state), `got ${r.state} score=${r.score}`);
  assert.equal(r.shouldNudge, true);
  assert.equal(r.stuckType, 'approach');
  assert.ok(r.reasons.length > 0);
});

test('first 30 seconds are never judged', () => {
  const s = makeSession();
  let r;
  for (let i = 0; i < 5; i++) r = s.win({ idleMs: 200_000 }, i === 0 ? { code: STUB } : {});
  assert.equal(r.state, 'working');
});

test('same compile error repeated while still typing -> syntax', () => {
  const s = makeSession();
  const err = (n) => `solution.cpp:${n}:5: error: 'x${n}' was not declared in this scope`;
  s.win({ keystrokes: 20, insertChars: 20, idleMs: 300, maxPauseMs: 800 }, { code: REAL });
  let r;
  for (let i = 0; i < 40; i++) s.win({ keystrokes: 10, insertChars: 8, deleteChars: 6, idleMs: 800, maxPauseMs: 1500 });
  for (let i = 0; i < 5; i++) {
    r = s.run('Compile Error', { stderr: err(10 + i) });
    for (let k = 0; k < 4; k++) {
      r = s.win({ keystrokes: 10, insertChars: 8, deleteChars: 6, idleMs: 800, maxPauseMs: 1500 });
    }
  }
  assert.ok(['likely_stuck', 'stuck'].includes(r.state), `got ${r.state} score=${r.score} ${JSON.stringify(r.signals)}`);
  assert.equal(r.stuckType, 'syntax');
});

test('real progress resets the state to working', () => {
  const s = makeSession();
  let r;
  for (let i = 0; i < 60; i++) r = s.win({ idleMs: (i + 1) * 5000 }, i === 0 ? { code: STUB } : {});
  assert.ok(['likely_stuck', 'stuck'].includes(r.state));
  r = s.win({ keystrokes: 40, insertChars: 50, deleteChars: 2, idleMs: 200, maxPauseMs: 1000 }, { code: REAL });
  assert.equal(r.state, 'working');
});

test('Accepted -> solved, and no nudges after that', () => {
  const s = makeSession();
  s.win({ keystrokes: 10, insertChars: 10 }, { code: REAL });
  const r = s.run('Accepted');
  assert.equal(r.state, 'solved');
  assert.equal(r.shouldNudge, false);
});

test('"I\'m stuck" button forces a nudge immediately', () => {
  const s = makeSession();
  s.win({ keystrokes: 10, insertChars: 10 }, { code: REAL });
  const r = s.d.ingestManualStuck();
  assert.equal(r.state, 'stuck');
  assert.equal(r.shouldNudge, true);
  assert.equal(r.manual, true);
});

test('cooldown: after a nudge is shown, the next one waits and is re-confirmed', () => {
  const s = makeSession();
  let r;
  for (let i = 0; i < 60; i++) r = s.win({ idleMs: (i + 1) * 5000 }, i === 0 ? { code: STUB } : {});
  assert.equal(r.shouldNudge, true);
  r = s.d.markNudgeShown();
  assert.equal(r.shouldNudge, false);
  // 20 s later: still cooling down
  for (let i = 0; i < 4; i++) r = s.win({ idleMs: 400_000 + i * 5000 });
  assert.equal(r.shouldNudge, false);
  // after cooldown + re-confirmation it can nudge again
  for (let i = 0; i < 20; i++) r = s.win({ idleMs: 500_000 + i * 5000 });
  assert.equal(r.shouldNudge, true);
});

test('tab hidden most of the time -> away, no nudge', () => {
  const s = makeSession();
  let r;
  for (let i = 0; i < 40; i++) r = s.win({ idleMs: (i + 1) * 5000, focusLostMs: 5000 }, i === 0 ? { code: STUB } : {});
  assert.equal(r.state, 'away');
  assert.equal(r.shouldNudge, false);
});

test('webcam metrics alone can never trigger stuck', () => {
  const s = makeSession();
  const calm = { coverage: 1, blinkRate: 16, browTension: 0.2, jawTension: 0.2, headMotion: 2 };
  const tense = { coverage: 1, blinkRate: 40, browTension: 0.9, jawTension: 0.9, headMotion: 9 };
  let r;
  for (let i = 0; i < 12; i++) {
    r = s.win({ keystrokes: 25, insertChars: 25, idleMs: 400, maxPauseMs: 900 }, { code: i === 0 ? REAL : undefined, video: { ...calm, blinkRate: 16 + (i % 3) } });
  }
  for (let i = 0; i < 30; i++) {
    r = s.win({ keystrokes: 25, insertChars: 25, idleMs: 400, maxPauseMs: 900 }, { video: tense });
    assert.notEqual(r.state, 'likely_stuck');
    assert.notEqual(r.state, 'stuck');
  }
  assert.ok(r.signals.video === null || r.signals.video >= 0);
});

test('webcam metrics give a small boost when other signals are already raised', () => {
  const run = (withVideo) => {
    const s = makeSession();
    const calm = (i) => ({ coverage: 1, blinkRate: 16 + (i % 3), browTension: 0.2 + (i % 2) * 0.02, jawTension: 0.2, headMotion: 2 });
    const tense = { coverage: 1, blinkRate: 40, browTension: 0.9, jawTension: 0.9, headMotion: 9 };
    for (let i = 0; i < 8; i++) {
      s.win({ keystrokes: 25, insertChars: 25, idleMs: 400, maxPauseMs: 900 }, { code: i === 0 ? STUB : undefined, video: withVideo ? calm(i) : undefined });
    }
    let r;
    for (let i = 0; i < 24; i++) {
      r = s.win({ idleMs: (i + 1) * 5000 }, { video: withVideo ? tense : undefined });
    }
    return r;
  };
  const a = run(false);
  const b = run(true);
  assert.ok(b.score > a.score, `${b.score} vs ${a.score}`);
  assert.ok(b.score - a.score <= 0.151);
});
