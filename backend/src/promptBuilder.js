'use strict';

const { HINT_LEVELS } = require("./hintLevels");

function buildTutorPrompt({
  problem,
  studentCode,
  failingTest, // { input, expected, actual, error }
  level,
  rejectionReason = null,
}) {
  const levelConfig = HINT_LEVELS[level];
  if (!levelConfig) {
    throw new Error(`Invalid hint level: ${level}`);
  }
  const kb = problem.knowledgeBase || {};
  const commonMistakes = Array.isArray(kb.commonMistakes) ? kb.commonMistakes : [];
  const draftHint = kb.draftHints?.[level] || "Guide the student based on their current code.";
  const referenceCpp = kb.referenceSolution?.cpp || "";

  const failingTestBlock = failingTest
    ? `Latest Failing Test:
- Input: ${failingTest.input}
- Expected: ${failingTest.expected}
- Actual: ${failingTest.actual ?? "N/A"}
- Error: ${failingTest.error ?? "None"}`
    : "Latest Failing Test: None yet.";

  const retryBlock = rejectionReason
    ? `\nIMPORTANT: Your previous hint was rejected because: "${rejectionReason}". Fix this and strictly follow the level rule.\n`
    : "";

  return `You are a concise DSA pair-programming tutor.

PROBLEM: ${problem.title} (${problem.difficulty})
STATEMENT: ${problem.statement}

PRIVATE TUTOR CONTEXT (Do not reveal directly unless allowed by level):
- Key Idea: ${kb.keyIdea || "N/A"}
- Common Mistakes: ${commonMistakes.length > 0 ? commonMistakes.join(" | ") : "N/A"}
- Draft Hint for Level ${level}: ${draftHint}
${level === 5 && referenceCpp ? `- Reference Solution:\n${referenceCpp}` : ""}

STUDENT'S CURRENT CODE:
${studentCode}

${failingTestBlock}

HINT LEVEL: ${level} (${levelConfig.name})
LEVEL RULE: ${levelConfig.rule}
${retryBlock}
OUTPUT CONSTRAINTS:
1. Write a personalized hint tailored to the student's code and failing test.
2. Maximum 2 to 3 sentences.
3. ${level < 5 ? "STRICTLY NO code blocks, NO backticks with code, and NO C++ syntax." : "You may include a minimal code snippet."}
4. Output ONLY the hint text.`;
}

module.exports = { buildTutorPrompt };