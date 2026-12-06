'use strict';

const { ramp, sum, fmtSecs } = require('../mathUtils');
const { similarity } = require('../codeAnalyzer');

function snapshotAtOrBefore(snapshots, t) {
  for (let i = snapshots.length - 1; i >= 0; i--) if (snapshots[i].t <= t) return snapshots[i];
  return null;
}

// Looks at the code itself: is the solution still empty, or are they rewriting in circles?
function scoreCode({ latest, snapshots, windows, elapsedMs, now, cfg }) {
  const c = cfg.code;
  if (!latest) return { score: 0, reasons: [], details: { isStub: null } };

  const reasons = [];

  const isStub = latest.statements <= c.stub.maxStatements;
  let stub = 0;
  if (isStub) {
    stub = ramp(elapsedMs, c.stub.graceMs, c.stub.graceMs + c.stub.fullAfterMs);
    if (stub >= 0.3) reasons.push(`Solution is still empty or almost empty after ${fmtSecs(elapsedMs)}`);
  }

  let spin = 0;
  const recent = windows.slice(-c.spin.lookbackWindows);
  const edited = sum(recent, (w) => w.editor.insertChars + w.editor.deleteChars);
  if (edited >= c.spin.minEditChars) {
    const ref = snapshotAtOrBefore(snapshots, now - c.spin.lookbackWindows * cfg.windowMs);
    if (ref) {
      const sim = similarity(ref.analysis, latest);
      spin = ramp(sim, c.spin.simLow, c.spin.simHigh);
      if (spin >= 0.3) reasons.push('Lots of editing, but the code is nearly the same as 2 minutes ago');
    }
  }

  return {
    score: Math.max(stub, spin),
    reasons,
    details: { isStub, statements: latest.statements, maxDepth: latest.maxDepth, stub, spin },
  };
}

module.exports = { scoreCode };
