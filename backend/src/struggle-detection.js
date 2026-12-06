'use strict';

// ============================================
// STRUGGLE DETECTION + VALIDATED HINT PIPELINE
// backend/src/struggle-detection.js
// ============================================

const axios = require('axios');
const { generateValidatedHint, OLLAMA_URL, HINT_MODEL } = require('./hintService');

const OLLAMA_BASE_URL = (() => {
  try {
    return new URL(OLLAMA_URL).origin;
  } catch {
    return 'http://localhost:11434';
  }
})();

// ============================================
// STRUGGLE SCORE CALCULATION
// ============================================

function calculateStruggleScore(facialMetrics) {
  const gazeScore = facialMetrics.gazeOnScreen ? 0 : 50;

  const blinkRate = facialMetrics.blinkRate;
  const blinkScore = (blinkRate > 30 || blinkRate < 5) ? 25 : 0;

  const eyeOpenScore = Math.max(0, (0.25 - facialMetrics.eyeOpenness) * 100);
  const eyeOpenScoreNormalized = Math.min(25, eyeOpenScore);

  let fixationScore = 0;
  if (facialMetrics.fixationSeconds < 2) {
    fixationScore = 15;
  } else if (facialMetrics.fixationSeconds > 30) {
    fixationScore = 20;
  }

  const browScore = facialMetrics.browFurrowScore * 40;

  const totalScore = gazeScore + blinkScore + eyeOpenScoreNormalized + fixationScore + browScore;

  return Math.round(Math.min(100, totalScore));
}

// ============================================
// HINT TRACKING
// ============================================

const hintStore = new Map();

function getHintData(userId, questionId) {
  const key = `${userId}:${questionId}`;
  if (!hintStore.has(key)) {
    hintStore.set(key, { count: 0, lastTime: 0 });
  }
  return hintStore.get(key);
}

function updateHintCount(userId, questionId, count = null) {
  const key = `${userId}:${questionId}`;
  const current = getHintData(userId, questionId);
  hintStore.set(key, {
    count: count != null ? count : current.count + 1,
    lastTime: Date.now(),
  });
}

// ============================================
// ROUTE HANDLERS
// ============================================

async function checkStruggle(req, res) {
  try {
    const {
      userId,
      questionId,
      facialMetrics,
      stuckState,
      question,
      currentCode,
      failingTest = null,
    } = req.body || {};

    if (!userId || !questionId || (!facialMetrics && !stuckState) || !question || currentCode == null) {
      return res.status(400).json({
        error: 'Missing required fields',
        shouldShowHint: false,
      });
    }

    const facialScore = facialMetrics ? calculateStruggleScore(facialMetrics) : 0;
    const telemetryStruggle = Boolean(stuckState?.shouldNudge);
    const score = facialMetrics
      ? facialScore
      : Math.round((Number(stuckState?.score) || 0) * 100);

    const isStruggling = facialScore >= 50 || telemetryStruggle;

    console.log(`[${new Date().toISOString()}] User ${userId} | Q ${questionId} | Score: ${score} | TelemetryNudge: ${telemetryStruggle}`);

    if (!isStruggling) {
      return res.json({
        shouldShowHint: false,
        score,
      });
    }

    const hintData = getHintData(userId, questionId);
    const timeSinceLast = (Date.now() - hintData.lastTime) / 1000;
    const isManual = Boolean(stuckState?.manual);

    if (!isManual && hintData.count > 0 && timeSinceLast < 30) {
      return res.json({
        shouldShowHint: false,
        score,
        hintCount: hintData.count,
      });
    }

    if (hintData.count >= 5 && !isManual) {
      return res.json({
        shouldShowHint: false,
        score,
        hintCount: 5,
      });
    }

    const nextHintNumber = Math.min(5, hintData.count + 1);
    console.log(`Generating validated Level ${nextHintNumber} hint for user ${userId}...`);

    const result = await generateValidatedHint({
      problemId: questionId,
      problem: question,
      studentCode: currentCode,
      failingTest,
      level: nextHintNumber,
    });

    updateHintCount(userId, questionId, nextHintNumber);

    return res.json({
      shouldShowHint: true,
      isSolution: nextHintNumber >= 5,
      hintNumber: nextHintNumber,
      hintCount: nextHintNumber,
      level: result.level,
      levelName: result.levelName,
      validated: result.validated,
      fallbackUsed: result.fallbackUsed,
      score,
      hint: result.hint,
    });
  } catch (error) {
    console.error('Error:', error.message);
    return res.status(500).json({
      error: error.message,
      shouldShowHint: false,
    });
  }
}

async function generateHintEndpoint(req, res) {
  try {
    const {
      userId = 'student-123',
      questionId,
      question = null,
      currentCode = '',
      failingTest = null,
      level = null,
    } = req.body || {};

    if (!questionId && !question) {
      return res.status(400).json({
        error: 'questionId or question is required',
        shouldShowHint: false,
      });
    }

    const effectiveId = questionId ?? question?.id ?? 'unknown';
    const hintData = getHintData(userId, effectiveId);
    const targetLevel = level != null ? Math.min(5, Math.max(1, Number(level))) : Math.min(5, hintData.count + 1);

    const result = await generateValidatedHint({
      problemId: effectiveId,
      problem: question,
      studentCode: currentCode,
      failingTest,
      level: targetLevel,
    });

    updateHintCount(userId, effectiveId, targetLevel);

    return res.json({
      shouldShowHint: true,
      isSolution: targetLevel >= 5,
      hintNumber: targetLevel,
      hintCount: targetLevel,
      level: result.level,
      levelName: result.levelName,
      validated: result.validated,
      fallbackUsed: result.fallbackUsed,
      hint: result.hint,
    });
  } catch (error) {
    console.error('Error generating hint:', error.message);
    return res.status(500).json({
      error: error.message,
      shouldShowHint: false,
    });
  }
}

function testStruggle(req, res) {
  const testMetrics = {
    faceDetected: true,
    gazeOnScreen: false,
    blinkRate: 35,
    eyeOpenness: 0.18,
    fixationSeconds: 45,
    browFurrowScore: 0.75,
  };

  const score = calculateStruggleScore(testMetrics);

  res.json({
    testMetrics,
    calculatedScore: score,
    threshold: 50,
    wouldTrigger: score >= 50,
    ollamaModel: HINT_MODEL,
    ollamaUrl: OLLAMA_BASE_URL,
  });
}

// ============================================
// HEALTH CHECK - Verify Ollama is running
// ============================================

async function healthCheck(req, res) {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    res.json({
      status: 'Ollama is running',
      models: response.data.models || [],
      currentModel: HINT_MODEL,
    });
  } catch (error) {
    res.status(500).json({
      status: 'Ollama is NOT running',
      error: 'Make sure Ollama is running: ollama serve',
      message: error.message,
    });
  }
}

module.exports = {
  checkStruggle,
  generateHintEndpoint,
  testStruggle,
  healthCheck,
  calculateStruggleScore,
};
