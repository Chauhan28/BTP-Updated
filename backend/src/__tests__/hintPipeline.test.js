'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { buildTutorPrompt } = require('../promptBuilder');
const { containsBlockedCode, validateHint } = require('../validator');
const { generateValidatedHint } = require('../hintService');
const { checkStruggle } = require('../struggle-detection');

test('buildTutorPrompt includes problem, student code, failing test, and rejectionReason', () => {
  const prompt = buildTutorPrompt({
    problem: {
      title: 'Two Sum',
      difficulty: 'Easy',
      statement: 'Find two indices that sum to target.',
      knowledgeBase: {
        keyIdea: 'Store complements in a map.',
        commonMistakes: ['Reusing same index'],
        draftHints: { 1: 'Check duplicate values.' },
      },
    },
    studentCode: 'int main() {}',
    failingTest: { input: '[3,3], 6', expected: '[0,1]', actual: '[0,0]', error: null },
    level: 1,
    rejectionReason: 'Too specific',
  });

  assert.match(prompt, /PROBLEM: Two Sum \(Easy\)/);
  assert.match(prompt, /Input: \[3,3\], 6/);
  assert.match(prompt, /Previous hint was rejected because: "Too specific"|Your previous hint was rejected because: "Too specific"/i);
  assert.match(prompt, /HINT LEVEL: 1 \(Conceptual Nudge\)/);
});

test('containsBlockedCode blocks code at levels 1-4 and allows at level 5', () => {
  const cppHint = 'Try using std::unordered_map<int, int> seen;';
  assert.equal(containsBlockedCode(cppHint, 2).blocked, true);
  assert.equal(containsBlockedCode(cppHint, 5).blocked, false);
});

test('validateHint rejects deterministic code before calling Ollama', async () => {
  let called = false;
  const mockFetch = async () => {
    called = true;
    throw new Error('Should not be called');
  };

  const res = await validateHint({
    hintText: 'Use `for (int i = 0; i < n; i++) {` here.',
    level: 2,
    problemTitle: 'Two Sum',
    fetchImpl: mockFetch,
  });

  assert.equal(res.valid, false);
  assert.equal(called, false);
});

test('generateValidatedHint retries with rejectionReason and succeeds on valid second attempt', async () => {
  const prompts = [];
  let callIndex = 0;

  const mockFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    callIndex += 1;

    // Call 1: generator returns code-containing hint (blocked deterministically at level 1)
    if (callIndex === 1) {
      prompts.push(body.prompt);
      return {
        ok: true,
        json: async () => ({ response: 'Use std::unordered_map to store indices.' }),
      };
    }

    // Call 2: generator retries with rejectionReason and returns clean conceptual hint
    if (callIndex === 2) {
      prompts.push(body.prompt);
      return {
        ok: true,
        json: async () => ({ response: 'Think about how you can avoid checking every pair twice when duplicate values appear.' }),
      };
    }

    // Call 3: judge validates the clean hint
    return {
      ok: true,
      json: async () => ({ response: JSON.stringify({ allowed: true, reason: 'Conceptual nudge only.' }) }),
    };
  };

  const result = await generateValidatedHint({
    problemId: 1,
    problem: { id: 1, title: 'Two Sum', difficulty: 'Easy', statement: 'Find two numbers.' },
    studentCode: '// empty',
    failingTest: { input: '[3,3], 6', expected: '[0,1]', actual: '[]' },
    level: 1,
    fetchImpl: mockFetch,
  });

  assert.equal(result.validated, true);
  assert.equal(result.attempts, 2);
  assert.equal(result.level, 1);
  assert.equal(result.fallbackUsed, false);
  assert.equal(prompts.length, 2);
  assert.match(prompts[1], /rejected because/i);
});

test('checkStruggle generates validated hint via Ollama pipeline when struggle is detected', async () => {
  const originalFetch = global.fetch;
  global.fetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    if (body.format === 'json') {
      return {
        ok: true,
        json: async () => ({ response: JSON.stringify({ allowed: true, reason: 'Valid level 1 hint.' }) }),
      };
    }
    return {
      ok: true,
      json: async () => ({ response: 'Consider what happens when the same number appears twice in the input.' }),
    };
  };

  try {
    let statusCode = 200;
    let payload = null;
    const res = {
      status(code) { statusCode = code; return this; },
      json(data) { payload = data; return this; },
    };

    await checkStruggle({
      body: {
        userId: 'test-user',
        questionId: 1,
        facialMetrics: {
          gazeOnScreen: false,
          blinkRate: 35,
          eyeOpenness: 0.18,
          fixationSeconds: 45,
          browFurrowScore: 0.75,
        },
        question: { id: 1, title: 'Two Sum', difficulty: 'Easy', statement: 'Find two indices.' },
        currentCode: 'int twoSum() { return {}; }',
      },
    }, res);

    assert.equal(statusCode, 200);
    assert.equal(payload.shouldShowHint, true);
    assert.equal(payload.validated, true);
    assert.equal(payload.level, 1);
    assert.match(payload.hint, /same number appears twice/);
  } finally {
    global.fetch = originalFetch;
  }
});
