'use strict';

const fs = require('fs');
const path = require('path');

// OFF by default. Set TELEMETRY_LOG_DIR to write one JSONL file per session,
// which is handy for tuning the rules on pilot data. This is a plain file log,
// not the database that comes later. Set TELEMETRY_LOG_CODE=1 to include code.

const DIR = process.env.TELEMETRY_LOG_DIR;
const WITH_CODE = process.env.TELEMETRY_LOG_CODE === '1';

if (DIR) fs.mkdirSync(DIR, { recursive: true });

function logEvent(sessionId, kind, payload = {}) {
  if (!DIR) return;
  const body = { ...payload };
  if (!WITH_CODE) delete body.code;
  const line = JSON.stringify({ t: Date.now(), kind, ...body }) + '\n';
  fs.appendFile(path.join(DIR, `${sessionId}.jsonl`), line, () => {});
}

module.exports = { logEvent };
