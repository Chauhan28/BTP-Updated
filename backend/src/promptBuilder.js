import { HINT_LEVELS } from "./hintLevels.js";

export function buildTutorPrompt({
  problem,
  studentCode,
  failingTest, // { input, expected, actual, error }
  level,
  rejectionReason = null,
}) {
  const levelConfig = HINT_LEVELS[level];
  const kb = problem.knowledgeBase;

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
- Key Idea: ${kb.keyIdea}
- Common Mistakes: ${kb.commonMistakes.join(" | ")}
- Draft Hint for Level ${level}: ${kb.draftHints[level]}
${level === 5 ? `- Reference Solution:\n${kb.referenceSolution.cpp}` : ""}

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