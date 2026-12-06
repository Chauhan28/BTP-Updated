'use strict';

// Protocol check for the telemetry WebSocket. Starts its own server on a random
// port, so it needs no other service running:  node scripts/telemetry-smoke.js
const http = require('http');
const assert = require('assert/strict');
const WebSocket = require('ws');
const { attachTelemetryChannel } = require('../src/telemetry/telemetryChannel');

const CODE = 'class Solution { public: int f(int x) { int y = x + 1; return y; } };';
const editor = (o = {}) => ({
  keystrokes: 5, insertChars: 5, deleteChars: 0, pasteChars: 0,
  cursorJumps: 0, idleMs: 100, maxPauseMs: 500, focusLostMs: 0, ...o,
});

function client(url, origin = 'http://localhost:5173') {
  const ws = new WebSocket(url, { headers: { Origin: origin } });
  const inbox = [];
  const waiters = [];
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString());
    const i = waiters.findIndex((w) => w.pred(m));
    if (i >= 0) waiters.splice(i, 1)[0].resolve(m);
    else inbox.push(m);
  });
  const next = (pred = () => true, ms = 2000) => new Promise((resolve, reject) => {
    const i = inbox.findIndex(pred);
    if (i >= 0) return resolve(inbox.splice(i, 1)[0]);
    const timer = setTimeout(() => reject(new Error('timed out waiting for a message')), ms);
    waiters.push({ pred, resolve: (m) => { clearTimeout(timer); resolve(m); } });
  });
  const open = new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
  const send = (o) => ws.send(typeof o === 'string' ? o : JSON.stringify(o));
  return { ws, open, send, next };
}

(async () => {
  const server = http.createServer();
  attachTelemetryChannel(server, { log: {} });
  await new Promise((r) => server.listen(0, r));
  const url = `ws://localhost:${server.address().port}/ws/telemetry`;
  const sid = 'smoke-session-001';

  // 1) hello -> ready
  const a = client(url);
  await a.open;
  a.send({ type: 'hello', sessionId: sid, problemId: 1, difficulty: 'Easy' });
  const ready = await a.next((m) => m.type === 'ready');
  assert.equal(ready.resumed, false);
  assert.equal(ready.state.state, 'working');

  // 2) a window -> stuck_state
  a.send({ type: 'window', seq: 1, durationMs: 5000, editor: editor(), code: CODE });
  const s1 = await a.next((m) => m.type === 'stuck_state');
  assert.equal(s1.state, 'working');

  // 3) duplicate seq is ignored (no reply), next seq works
  a.send({ type: 'window', seq: 1, durationMs: 5000, editor: editor() });
  a.send({ type: 'window', seq: 2, durationMs: 5000, editor: editor() });
  const s2 = await a.next((m) => m.type === 'stuck_state');
  assert.equal(s2.seq, s1.seq + 1);

  // 4) run_result and the "I'm stuck" button
  a.send({ type: 'run_result', kind: 'run', verdict: 'Wrong Answer', caseNum: 1, totalPassed: 0, totalCases: 3 });
  await a.next((m) => m.type === 'stuck_state');
  a.send({ type: 'manual_stuck' });
  const m1 = await a.next((m) => m.type === 'stuck_state');
  assert.equal(m1.state, 'stuck');
  assert.equal(m1.shouldNudge, true);

  // 5) nudge_shown starts the cooldown
  a.send({ type: 'nudge_shown' });
  const n1 = await a.next((m) => m.type === 'stuck_state');
  assert.equal(n1.shouldNudge, false);

  // 6) bad input gets an error, not a crash
  a.send('not json');
  assert.equal((await a.next((m) => m.type === 'error')).code, 'bad_json');
  a.send({ type: 'window', seq: 3, editor: editor(), code: 'x'.repeat(100_001) });
  assert.equal((await a.next((m) => m.type === 'error')).code, 'code_too_large');
  a.send({ type: 'nope' });
  assert.equal((await a.next((m) => m.type === 'error')).code, 'unknown_type');

  // 7) ping
  a.send({ type: 'ping' });
  await a.next((m) => m.type === 'pong');

  // 8) reconnect with the same sessionId resumes the same detector
  a.ws.close();
  const b = client(url);
  await b.open;
  b.send({ type: 'hello', sessionId: sid, problemId: 1, difficulty: 'Easy' });
  const ready2 = await b.next((m) => m.type === 'ready');
  assert.equal(ready2.resumed, true);

  // 9) messages before hello are refused
  const c = client(url);
  await c.open;
  c.send({ type: 'window', seq: 1, editor: editor() });
  assert.equal((await c.next((m) => m.type === 'error')).code, 'hello_required');

  // 10) a foreign Origin is rejected
  const d = client(url, 'http://evil.example');
  await new Promise((resolve) => { d.ws.on('error', resolve); d.ws.on('unexpected-response', resolve); });

  b.ws.close(); c.ws.close();
  server.close();
  console.log('telemetry smoke test: all checks passed');
  process.exit(0);
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
