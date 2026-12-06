'use strict';

// In-memory sessions only (no database yet). A session survives a short
// disconnect, so a page refresh or Wi-Fi blip resumes with the same detector.

const sessions = new Map(); // id -> { id, detector, conn, lastSeen, lastSeq }

function getOrCreate(id, factory) {
  let s = sessions.get(id);
  const resumed = Boolean(s);
  if (!s) {
    s = { id, detector: factory(), conn: null, lastSeen: Date.now(), lastSeq: -1 };
    sessions.set(id, s);
  }
  s.lastSeen = Date.now();
  return { session: s, resumed };
}

function touch(s) {
  s.lastSeen = Date.now();
}

function detach(s, conn) {
  if (s && s.conn === conn) s.conn = null;
}

function sweep(ttlMs) {
  const cutoff = Date.now() - ttlMs;
  for (const [id, s] of sessions) if (!s.conn && s.lastSeen < cutoff) sessions.delete(id);
}

function startSweeper({ ttlMs = 10 * 60_000, everyMs = 60_000 } = {}) {
  const timer = setInterval(() => sweep(ttlMs), everyMs);
  timer.unref();
  return () => clearInterval(timer);
}

const size = () => sessions.size;

module.exports = { getOrCreate, touch, detach, sweep, startSweeper, size };
