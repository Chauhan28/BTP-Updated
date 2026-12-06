'use strict';

const { HINT_LEVELS } = require("./hintLevels");

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/generate";
const JUDGE_MODEL = process.env.OLLAMA_JUDGE_MODEL || "qwen2.5:3b";

// 1. Deterministic blocker for Levels 1–4
function containsBlockedCode(hintText, level) {
  if (level >= 5) return { blocked: false };

  const patterns = [
    { name: "Markdown code block", regex: /```[\s\S]*?```/ },
    { name: "C++ STL/namespace syntax", regex: /\bstd::|unordered_map|vector<|ListNode\*/ },
    { name: "C++ control/return statement", regex: /\b(for|while|if)\s*\([^)]*\)\s*\{?|return\s+[^.;]+;/ },
    { name: "C++ pointer/scope/include", regex: /#include|->|::|\b(int|bool|void|auto)\s+\w+\s*=/ },
    { name: "Semicolon-terminated code statement", regex: /[a-zA-Z0-9_\)\]]\s*;\s*$/m },
  ];

  for (const { name, regex } of patterns) {
    if (regex.test(hintText)) {
      return { blocked: true, reason: `Contains ${name}, which is forbidden at Level ${level}.` };
    }
  }
  return { blocked: false };
}

// 2. LLM Judge check via Ollama
async function judgeHintWithOllama({ hintText, level, problemTitle, fetchImpl = fetch }) {
  const levelConfig = HINT_LEVELS[level];
  if (!levelConfig) {
    return { allowed: false, reason: `Invalid hint level: ${level}` };
  }

  const judgePrompt = `You are a strict hint-level validator for a coding tutor.
Problem: ${problemTitle}
Target Level: ${level} (${levelConfig.name})
Allowed Rule: ${levelConfig.rule}

Candidate Hint:
"${hintText}"

Question: Does this candidate hint reveal MORE than Level ${level} allows?
Respond ONLY with valid JSON in this exact format:
{"allowed": true/false, "reason": "short explanation"}`;

  const response = await fetchImpl(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: JUDGE_MODEL,
      prompt: judgePrompt,
      format: "json",
      stream: false,
      options: { temperature: 0 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama judge request failed with status ${response.status}`);
  }

  const data = await response.json();
  try {
    return JSON.parse(data.response);
  } catch {
    return { allowed: false, reason: "Judge returned invalid JSON." };
  }
}

async function validateHint({ hintText, level, problemTitle, fetchImpl = fetch }) {
  const codeCheck = containsBlockedCode(hintText, level);
  if (codeCheck.blocked) {
    return { valid: false, reason: codeCheck.reason };
  }

  const judgeResult = await judgeHintWithOllama({ hintText, level, problemTitle, fetchImpl });
  return {
    valid: Boolean(judgeResult.allowed),
    reason: judgeResult.reason || "Reveals more than allowed for this level.",
  };
}

module.exports = {
  containsBlockedCode,
  judgeHintWithOllama,
  validateHint,
};