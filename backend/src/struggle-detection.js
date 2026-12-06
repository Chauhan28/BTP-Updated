// ============================================
// STRUGGLE DETECTION - Ollama Only
// backend/src/struggle-detection.js
// ============================================

const express = require('express');
const axios = require('axios');

// ============================================
// OLLAMA CONFIGURATION
// ============================================

const OLLAMA_BASE_URL = 'http://localhost:11434';
const OLLAMA_MODEL = 'mistral'; // or 'llama2', 'neural-chat'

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

function updateHintCount(userId, questionId) {
  const key = `${userId}:${questionId}`;
  const current = getHintData(userId, questionId);
  hintStore.set(key, {
    count: current.count + 1,
    lastTime: Date.now()
  });
}

// ============================================
// OLLAMA FUNCTIONS
// ============================================

async function generateHint(questionData, studentCode, hintNumber) {
  const hints = [
    "Ask a guiding question about their approach",
    "Point to a specific area of code to review",
    "Suggest a test case they should verify",
    "Walk through the logic step-by-step",
    "Provide pseudo-code structure"
  ];

  const strategy = hints[Math.min(hintNumber - 1, hints.length - 1)];

  const prompt = `You are a helpful coding tutor. A student is working on this problem and needs a hint.

PROBLEM:
${questionData.title}
${questionData.description}

STUDENT'S CODE:
\`\`\`${questionData.language || 'cpp'}
${studentCode}
\`\`\`

This is hint #${hintNumber} out of 5.

For hint #${hintNumber}, your strategy should be:
${strategy}

IMPORTANT: Keep response brief (2-3 sentences max). Don't give away the solution. Be encouraging.`;

  try {
    const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false
    });

    return response.data.response.trim();
  } catch (error) {
    console.error('Ollama error:', error.message);
    throw new Error('Failed to generate hint. Make sure Ollama is running: ollama serve');
  }
}

async function generateSolution(questionData, studentCode) {
  const prompt = `You are a coding tutor providing a complete solution.

PROBLEM:
${questionData.title}
${questionData.description}

STUDENT'S ATTEMPT:
\`\`\`${questionData.language || 'cpp'}
${studentCode}
\`\`\`

Provide a clean, well-commented solution with:
1. Complete working code
2. Explanation of the approach
3. Key insights and complexity analysis

Make it educational and detailed.`;

  try {
    const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false
    });

    return response.data.response.trim();
  } catch (error) {
    console.error('Ollama error:', error.message);
    throw new Error('Failed to generate solution. Make sure Ollama is running: ollama serve');
  }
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
      question,
      currentCode
    } = req.body;

    // Validate
    if (!userId || !questionId || !facialMetrics || !question || !currentCode) {
      return res.status(400).json({
        error: 'Missing required fields',
        shouldShowHint: false
      });
    }

    // Calculate score
    const score = calculateStruggleScore(facialMetrics);

    console.log(`[${new Date().toISOString()}] User ${userId} | Q ${questionId} | Score: ${score}`);

    // Below threshold - no hint
    if (score < 50) {
      return res.json({
        shouldShowHint: false,
        score: score
      });
    }

    // Check debouncing
    const hintData = getHintData(userId, questionId);
    const timeSinceLast = (Date.now() - hintData.lastTime) / 1000;

    if (hintData.count > 0 && timeSinceLast < 30) {
      return res.json({
        shouldShowHint: false,
        score: score,
        hintCount: hintData.count
      });
    }

    // Max hints reached
    if (hintData.count >= 5) {
      return res.json({
        shouldShowHint: true,
        isSolution: true,
        hintCount: 5,
        hint: "Here's the complete solution to study:"
      });
    }

    // Generate hint or solution
    const nextHintNumber = hintData.count + 1;
    let hintText;
    let isSolution = false;

    console.log(`Generating hint #${nextHintNumber} for user ${userId}...`);

    if (nextHintNumber >= 4) {
      // Hints 4-5: Show full solution
      hintText = await generateSolution(question, currentCode);
      isSolution = true;
    } else {
      // Hints 1-3: Show progressive hints
      hintText = await generateHint(question, currentCode, nextHintNumber);
    }

    updateHintCount(userId, questionId);

    return res.json({
      shouldShowHint: true,
      isSolution: isSolution,
      hintNumber: nextHintNumber,
      hintCount: nextHintNumber,
      score: score,
      hint: hintText
    });

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({
      error: error.message,
      shouldShowHint: false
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
    browFurrowScore: 0.75
  };

  const score = calculateStruggleScore(testMetrics);

  res.json({
    testMetrics,
    calculatedScore: score,
    threshold: 50,
    wouldTrigger: score >= 50,
    ollamaModel: OLLAMA_MODEL,
    ollamaUrl: OLLAMA_BASE_URL
  });
}

// ============================================
// HEALTH CHECK - Verify Ollama is running
// ============================================

async function healthCheck(req, res) {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    res.json({
      status: 'Ollama is running ✅',
      models: response.data.models || [],
      currentModel: OLLAMA_MODEL
    });
  } catch (error) {
    res.status(500).json({
      status: 'Ollama is NOT running ❌',
      error: 'Make sure Ollama is running: ollama serve',
      message: error.message
    });
  }
}

// ============================================
// EXPORT
// ============================================

module.exports = {
  checkStruggle,
  testStruggle,
  healthCheck,
  calculateStruggleScore
};