'use strict';

const HINT_LEVELS = {
  1: {
    name: "Conceptual Nudge",
    rule: "Ask a guiding question or point out the core observation. Do NOT name specific data structures, algorithms, or code.",
    allowCode: false,
  },
  2: {
    name: "Pattern / Data Structure",
    rule: "Name the relevant algorithmic pattern or data structure (e.g., Hash Map, Two Pointers), and explain why it helps. Do NOT give step-by-step logic or code.",
    allowCode: false,
  },
  3: {
    name: "High-Level Strategy",
    rule: "Outline the main algorithmic approach and how to handle the student's current bug or failing test conceptually. Do NOT write pseudocode or C++ syntax.",
    allowCode: false,
  },
  4: {
    name: "Step-by-Step Logic",
    rule: "Give concrete step-by-step logic in plain English, including edge cases relevant to their failing test. Do NOT output code blocks or C++ statements.",
    allowCode: false,
  },
  5: {
    name: "Targeted Code / Pseudocode",
    rule: "Provide a short code snippet or exact fix for the student's bug, referencing their failing test case. Keep it concise (2-3 sentences + minimal snippet).",
    allowCode: true,
  },
};

module.exports = { HINT_LEVELS };