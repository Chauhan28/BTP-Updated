// Thin WebSocket client for the telemetry channel: connects, says hello,
// reconnects with backoff, and hands stuck_state messages to the UI.

const DEFAULT_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws/telemetry';

// One id per problem per browser tab, so a refresh resumes the same session.
export function getSessionId(problemId) {
  const key = `btp-telemetry-session-${problemId}`;
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export class TelemetryClient {
  constructor({ url = DEFAULT_URL, hello, onState, onStatus }) {
    this.url = url;
    this.hello = hello;
    this.onState = onState || (() => {});
    this.onStatus = onStatus || (() => {});
    this.ws = null;
    this.ready = false;
    this.closed = false;
    this.retry = 0;
    this.seq = 0;
    this.pending = []; // run results / button presses made while offline
    this.timer = null;
  }

  connect() {
    if (this.closed) return;
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      this.retry = 0;
      this.ws.send(JSON.stringify({ type: 'hello', ...this.hello }));
    };

    this.ws.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      if (msg.type === 'ready') {
        this.ready = true;
        this.onStatus(true);
        this.onState(msg.state);
        for (const m of this.pending.splice(0)) this.ws.send(JSON.stringify(m));
      } else if (msg.type === 'stuck_state') {
        this.onState(msg);
      } else if (msg.type === 'error') {
        console.warn('[telemetry]', msg.code, msg.message);
      }
    };

    this.ws.onclose = () => {
      this.ready = false;
      this.onStatus(false);
      if (this.closed) return;
      const delay = Math.min(15000, 1000 * 2 ** this.retry++);
      this.timer = setTimeout(() => this.connect(), delay);
    };

    this.ws.onerror = () => this.ws.close();
  }

  // Window summaries are dropped while offline (stale data is not useful).
  sendWindow(win) {
    if (!this.ready) return;
    this.ws.send(JSON.stringify({ ...win, type: 'window', seq: ++this.seq }));
  }

  // Everything else is kept and sent once the connection is back.
  sendEvent(msg) {
    if (this.ready) this.ws.send(JSON.stringify(msg));
    else this.pending.push(msg);
  }

  close() {
    this.closed = true;
    clearTimeout(this.timer);
    this.ws?.close();
  }
}
