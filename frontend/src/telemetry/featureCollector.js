// Turns raw Monaco events into one small summary per window (default 5 s).
// Only counts and timings leave the browser, plus the code text itself
// (only when it changed) so the server can look at the code's structure.

// Monaco's CursorChangeReason.Explicit (mouse click, keyboard move)
const CURSOR_EXPLICIT = 3;

export class FeatureCollector {
  /**
   * @param {object}   opts
   * @param {Function} opts.getVideoMetrics optional; returns the latest webcam
   *        metrics object or null (see INTEGRATION.md for the fields).
   */
  constructor({ getVideoMetrics = null } = {}) {
    this.getVideoMetrics = getVideoMetrics;
    this.editor = null;
    this.lastEditAt = Date.now();
    this.lostSince = null;
    this.lastLine = 1;
    this.docLength = 0;
    this.dirty = true; // send the code in the very first window
    this.resetWindow(Date.now());
  }

  resetWindow(t) {
    this.windowStart = t;
    this.keystrokes = 0;
    this.inserts = 0;
    this.deletes = 0;
    this.pastes = 0;
    this.jumps = 0;
    this.maxPause = 0;
    this.lostMs = 0;
  }

  attach(editor) {
    this.editor = editor;
    const subs = [];

    subs.push(editor.onKeyDown(() => { this.keystrokes += 1; }));

    const model = () => editor.getModel();
    this.docLength = model()?.getValueLength() ?? 0;

    subs.push(editor.onDidChangeModelContent((e) => {
      const prevLength = this.docLength;
      this.docLength = model()?.getValueLength() ?? 0;

      if (e.isFlush) { this.dirty = true; return; } // setValue(), not the student typing

      // The page replaces the WHOLE document when it loads a starter template or
      // the student presses Reset. That is not typing, so do not count it.
      if (e.changes.length === 1) {
        const ch = e.changes[0];
        const wholeDoc = ch.range.startLineNumber === 1 && ch.range.startColumn === 1 && ch.rangeLength === prevLength;
        if (wholeDoc && ch.text.length > 1) { this.dirty = true; return; }
      }

      let ins = 0;
      let del = 0;
      for (const ch of e.changes) { ins += ch.text.length; del += ch.rangeLength; }
      if (!ins && !del) return;
      const t = Date.now();
      this.maxPause = Math.max(this.maxPause, t - this.lastEditAt);
      this.lastEditAt = t;
      this.inserts += ins;
      this.deletes += del;
      this.dirty = true;
    }));

    subs.push(editor.onDidPaste((e) => {
      const model = editor.getModel();
      if (model) this.pastes += model.getValueInRange(e.range).length;
    }));

    subs.push(editor.onDidChangeCursorPosition((e) => {
      const line = e.position.lineNumber;
      if (e.reason === CURSOR_EXPLICIT && Math.abs(line - this.lastLine) >= 5) this.jumps += 1;
      this.lastLine = line;
    }));

    // Focus: tab hidden or window not focused counts as "away".
    const away = () => document.hidden || !document.hasFocus();
    const onFocusChange = () => {
      const t = Date.now();
      if (away()) {
        if (this.lostSince === null) this.lostSince = t;
      } else if (this.lostSince !== null) {
        this.lostMs += t - Math.max(this.lostSince, this.windowStart);
        this.lostSince = null;
      }
    };
    if (away()) this.lostSince = Date.now();
    window.addEventListener('blur', onFocusChange);
    window.addEventListener('focus', onFocusChange);
    document.addEventListener('visibilitychange', onFocusChange);

    return () => {
      subs.forEach((s) => s?.dispose?.());
      window.removeEventListener('blur', onFocusChange);
      window.removeEventListener('focus', onFocusChange);
      document.removeEventListener('visibilitychange', onFocusChange);
    };
  }

  // Build the summary for the window that just ended and start a new one.
  flush() {
    const t = Date.now();
    if (this.lostSince !== null) this.lostMs += t - Math.max(this.lostSince, this.windowStart);

    const win = {
      durationMs: t - this.windowStart,
      editor: {
        keystrokes: this.keystrokes,
        insertChars: this.inserts,
        deleteChars: this.deletes,
        pasteChars: this.pastes,
        cursorJumps: this.jumps,
        idleMs: t - this.lastEditAt,
        maxPauseMs: this.maxPause,
        focusLostMs: this.lostMs,
      },
    };

    if (this.dirty && this.editor) {
      win.code = this.editor.getValue();
      this.dirty = false;
    }

    const video = this.getVideoMetrics?.();
    if (video) win.video = video;

    this.resetWindow(t);
    return win;
  }
}
