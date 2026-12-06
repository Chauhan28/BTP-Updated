'use strict';

const { WebSocketServer } = require('ws');
const { parseMessage } = require('./messageSchema');
const store = require('./sessionStore');
const { logEvent } = require('./eventLogger');
const { StuckDetector } = require('../stuck');
const stuckConfig = require('../stuck/stuckConfig');

const DEFAULT_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',').map((s) => s.trim()).filter(Boolean);

/**
 * Attaches the telemetry WebSocket to an existing http.Server, at /ws/telemetry.
 *
 *   browser -> server: hello, window, run_result, manual_stuck, nudge_shown, ping
 *   server -> browser: ready, stuck_state, error, pong
 *
 * Usage (backend/src/server.js):
 *   const server = app.listen(PORT, ...);
 *   attachTelemetryChannel(server);
 */
function attachTelemetryChannel(httpServer, opts = {}) {
  const {
    path = '/ws/telemetry',
    allowedOrigins = DEFAULT_ORIGINS,
    maxMessagesPerSecond = 20,
    heartbeatMs = 30_000,
    log = console,
  } = opts;

  const wss = new WebSocketServer({
    server: httpServer,
    path,
    maxPayload: 256 * 1024,
    // Browsers always send an Origin. Tools like wscat do not, so those are let through.
    verifyClient: ({ origin }) => !origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin),
  });

  const stopSweeper = store.startSweeper();
  const conns = new Set();

  const send = (ws, payload) => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
  };
  const sendError = (ws, code, message) => send(ws, { type: 'error', code, message });

  // Simple token bucket per connection.
  const allow = (conn) => {
    const now = Date.now();
    conn.tokens = Math.min(maxMessagesPerSecond, conn.tokens + ((now - conn.lastRefill) / 1000) * maxMessagesPerSecond);
    conn.lastRefill = now;
    if (conn.tokens < 1) return false;
    conn.tokens -= 1;
    return true;
  };

  wss.on('connection', (ws) => {
    const conn = { ws, session: null, alive: true, tokens: maxMessagesPerSecond, lastRefill: Date.now(), strikes: 0 };

    conns.add(conn);
    ws.on('pong', () => { conn.alive = true; });

    ws.on('message', (data, isBinary) => {
      if (isBinary) return sendError(ws, 'binary_not_supported', 'Send JSON text messages');

      if (!allow(conn)) {
        conn.strikes += 1;
        sendError(ws, 'rate_limited', 'Too many messages');
        if (conn.strikes >= 5) ws.close(1008, 'rate limit');
        return;
      }

      const parsed = parseMessage(data.toString());
      if (!parsed.ok) return sendError(ws, parsed.code, parsed.message);
      const msg = parsed.msg;

      if (msg.type === 'ping') return send(ws, { type: 'pong', t: Date.now() });

      if (msg.type === 'hello') {
        const { session, resumed } = store.getOrCreate(msg.sessionId, () => new StuckDetector({
          sessionId: msg.sessionId,
          problemId: msg.problemId,
          difficulty: msg.difficulty,
        }));
        if (session.conn && session.conn !== conn) session.conn.ws.close(4000, 'replaced by a newer connection');
        session.conn = conn;
        conn.session = session;
        logEvent(session.id, 'hello', { problemId: msg.problemId, difficulty: msg.difficulty, resumed });
        return send(ws, {
          type: 'ready',
          sessionId: session.id,
          resumed,
          windowMs: stuckConfig.windowMs,
          state: session.detector.snapshot(),
        });
      }

      const session = conn.session;
      if (!session) return sendError(ws, 'hello_required', 'Send "hello" first');
      store.touch(session);

      let result;
      switch (msg.type) {
        case 'window':
          if (msg.seq <= session.lastSeq) return; // duplicate or out of order
          session.lastSeq = msg.seq;
          result = session.detector.ingestWindow(msg);
          logEvent(session.id, 'window', { editor: msg.editor, video: msg.video, code: msg.code, result });
          break;
        case 'run_result':
          result = session.detector.ingestRunResult(msg);
          logEvent(session.id, 'run_result', { verdict: msg.verdict, caseNum: msg.caseNum, totalPassed: msg.totalPassed, result });
          break;
        case 'manual_stuck':
          result = session.detector.ingestManualStuck();
          logEvent(session.id, 'manual_stuck', { result });
          break;
        case 'nudge_shown':
          result = session.detector.markNudgeShown();
          logEvent(session.id, 'nudge_shown', { result });
          break;
        default:
          return;
      }
      send(ws, result);
    });

    ws.on('close', () => { conns.delete(conn); store.detach(conn.session, conn); });
    ws.on('error', (err) => log.warn?.('[telemetry] socket error:', err.message));
  });

  // Drop connections that stopped answering pings (closed laptop, dead Wi-Fi).
  const heartbeat = setInterval(() => {
    for (const conn of conns) {
      if (!conn.alive) { conn.ws.terminate(); continue; }
      conn.alive = false;
      conn.ws.ping();
    }
  }, heartbeatMs);
  heartbeat.unref();

  wss.on('close', () => { clearInterval(heartbeat); stopSweeper(); });
  log.log?.(`[telemetry] WebSocket listening on ${path}`);
  return wss;
}

module.exports = { attachTelemetryChannel };
