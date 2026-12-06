'use strict';

const { HINT_LEVELS } = require('./hintLevels');
const { buildTutorPrompt } = require('./promptBuilder');
const { validateHint, containsBlockedCode } = require('./validator');
const { knowledgeBases } = require('./knowledgeBase');
const { getProblem } = require('./problems');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
const HINT_MODEL = process.env.OLLAMA_MODEL || process.env.OLLAMA_JUDGE_MODEL || 'qwen2.5:3b';
const MAX_VALIDATION_ATTEMPTS = 3;

function clampLevel(level) {
  const n = Number(level);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(5, Math.round(n)));
}

function resolveProblem({ problemId, problem }) {
  const id = problemId ?? problem?.id;
  const numericId = id != null ? Number(id) : null;
  const backendProblem = numericId != null && !Number.isNaN(numericId) ? getProblem(numericId) : null;
  const kb = problem?.knowledgeBase || (numericId != null ? knowledgeBases[numericId] : null) || {};

  return {
    id: numericId ?? problem?.id ?? null,
    title: problem?.title || kb.title || backendProblem?.title || 'Coding Problem',
    difficulty: problem?.difficulty || 'Medium',
    statement: problem?.statement || problem?.description || '',
    knowledgeBase: kb,
  };
}

async function callOllamaGenerate({ prompt, model = HINT_MODEL, url = OLLAMA_URL, fetchImpl = fetch }) {
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
    });
  } catch (err) {
    throw new Error(`Failed to connect to Ollama at ${url}: ${err.message}`);
  }

  if (!response.ok) {
    throw new Error(`Ollama generate request failed with status ${response.status}`);
  }

  const data = await response.json();
  const text = String(data?.response || '').trim();
  if (!text) {
    throw new Error('Ollama returned an empty hint response.');
  }
  return text;
}

/**
 * Full hint pipeline:
 * 1. Build prompt via promptBuilder.js
 * 2. Generate candidate hint via Ollama
 * 3. Validate candidate hint via validator.js (retry with rejectionReason if rejected)
 */
async function generateValidatedHint({
  problemId = null,
  problem = null,
  studentCode = '',
  failingTest = null,
  level = 1,
  maxAttempts = MAX_VALIDATION_ATTEMPTS,
  fetchImpl = fetch,
  ollamaUrl = OLLAMA_URL,
  hintModel = HINT_MODEL,
}) {
  const targetLevel = clampLevel(level);
  const resolvedProblem = resolveProblem({ problemId, problem });
  let rejectionReason = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const prompt = buildTutorPrompt({
      problem: resolvedProblem,
      studentCode,
      failingTest,
      level: targetLevel,
      rejectionReason,
    });

    const candidateHint = await callOllamaGenerate({
      prompt,
      model: hintModel,
      url: ollamaUrl,
      fetchImpl,
    });

    const validation = await validateHint({
      hintText: candidateHint,
      level: targetLevel,
      problemTitle: resolvedProblem.title,
      fetchImpl,
    });

    if (validation.valid) {
      return {
        hint: candidateHint,
        level: targetLevel,
        levelName: HINT_LEVELS[targetLevel].name,
        validated: true,
        attempts: attempt,
        fallbackUsed: false,
      };
    }

    rejectionReason = validation.reason;
  }

  const draftHint = resolvedProblem.knowledgeBase?.draftHints?.[targetLevel];
  if (draftHint && !containsBlockedCode(draftHint, targetLevel).blocked) {
    return {
      hint: draftHint,
      level: targetLevel,
      levelName: HINT_LEVELS[targetLevel].name,
      validated: false,
      attempts: maxAttempts,
      fallbackUsed: true,
      rejectionReason,
    };
  }

  throw new Error(`Generated hint failed validation at level ${targetLevel}: ${rejectionReason}`);
}

module.exports = {
  generateValidatedHint,
  resolveProblem,
  clampLevel,
  OLLAMA_URL,
  HINT_MODEL,
};
