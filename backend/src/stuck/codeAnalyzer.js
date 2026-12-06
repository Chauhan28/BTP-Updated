'use strict';

const crypto = require('crypto');

// Light, forgiving C++ analysis. It works on half-written code because it only
// uses regexes and token counts. If you later add tree-sitter on the server,
// replace analyzeCode() and keep the same return shape.

const TOKEN_RE = /[A-Za-z_]\w*|\d+(?:\.\d+)?|\S/g;

function stripNoise(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""')
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''");
}

// Remove `for (...)` headers (with nested parentheses) so their semicolons
// are not counted as statements.
function removeForHeaders(s) {
  const re = /\bfor\s*\(/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    let depth = 1;
    let j = re.lastIndex;
    while (j < s.length && depth > 0) {
      const ch = s[j++];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
    }
    out += s.slice(last, m.index) + ' for() ';
    last = j;
    re.lastIndex = j;
  }
  return out + s.slice(last);
}

function maxBraceDepth(s) {
  let depth = 0;
  let max = 0;
  for (const ch of s) {
    if (ch === '{') max = Math.max(max, ++depth);
    else if (ch === '}') depth = Math.max(0, depth - 1);
  }
  return max;
}

function analyzeCode(src) {
  const clean = stripNoise(String(src || ''));
  const tokens = clean.match(TOKEN_RE) || [];
  const counts = new Map();
  for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);

  const noFor = removeForHeaders(clean).replace(/\}\s*;/g, '}');
  const statements = (noFor.match(/;/g) || []).length;

  return {
    hash: crypto.createHash('sha1').update(tokens.join(' ')).digest('hex'),
    counts,
    total: tokens.length,
    statements,
    maxDepth: maxBraceDepth(clean),
    lines: String(src || '').split('\n').length,
  };
}

// Dice coefficient over token multisets: 1 = same tokens, 0 = nothing shared.
function similarity(a, b) {
  if (!a || !b) return 0;
  if (!a.total && !b.total) return 1;
  let inter = 0;
  for (const [t, c] of a.counts) {
    const d = b.counts.get(t);
    if (d) inter += Math.min(c, d);
  }
  return (2 * inter) / (a.total + b.total);
}

module.exports = { analyzeCode, similarity };
