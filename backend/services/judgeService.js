'use strict';

/**
 * judgeService.js — Central judge orchestrator
 *
 * Public API (unchanged — no breaking changes):
 *   evaluate(code, language, testCases)    → SUBMIT mode (stop at first failure)
 *   evaluateAll(code, language, testCases) → RUN mode (collect all results)
 *
 * Internally routes to the real Docker-based runners:
 *   javascript → executor/jsRunner   (Docker + VM fallback)
 *   python     → executor/pythonRunner (Docker required)
 *   cpp        → executor/cppRunner    (Docker required, type-aware wrapper)
 */

const jsRunner     = require('../executor/jsRunner');
const pythonRunner = require('../executor/pythonRunner');
const cppRunner    = require('../executor/cppRunner');

class JudgeService {

  // ───────────────────────────────────────────────────────────────────────────
  // SUBMIT MODE — stop on first failure, return a single verdict
  // Called by: submissionController.js
  // ───────────────────────────────────────────────────────────────────────────
  async evaluate(code, language, testCases) {
    let passedCount = 0;
    const totalCount = testCases.length;

    for (let i = 0; i < totalCount; i++) {
      const testCase = testCases[i];
      const result   = await this.execute(code, language, testCase);

      if (result.success) {
        passedCount++;
      } else {
        return {
          verdict:     result.verdict || 'Wrong Answer',
          passedCount: i,
          totalCount,
          failDetails: {
            input:    testCase.input,
            expected: testCase.expectedOutput,
            got:      result.actualOutput ?? 'null',
          },
        };
      }
    }

    return { verdict: 'Accepted', passedCount: totalCount, totalCount, failDetails: null };
  }

  // ───────────────────────────────────────────────────────────────────────────
  // RUN MODE — run ALL test cases, collect every result (no early exit)
  // Called by: runController.js
  // Does NOT touch the database.
  // ───────────────────────────────────────────────────────────────────────────
  async evaluateAll(code, language, testCases) {
    const results     = [];
    let   passedCount = 0;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const result   = await this.execute(code, language, testCase);

      if (result.success) {
        passedCount++;
        results.push({ testCaseIndex: i + 1, status: 'Passed' });
      } else {
        results.push({
          testCaseIndex: i + 1,
          status:   result.verdict || 'Wrong Answer',
          input:    testCase.input,
          expected: testCase.expectedOutput,
          got:      result.actualOutput ?? 'null',
        });
      }
    }

    return {
      passed:    passedCount,
      total:     testCases.length,
      allPassed: passedCount === testCases.length,
      results,
    };
  }

  // ───────────────────────────────────────────────────────────────────────────
  // EXECUTOR — dispatch to the appropriate language runner
  // Each runner returns: { success, verdict?, actualOutput? }
  // ───────────────────────────────────────────────────────────────────────────
  async execute(code, language, testCase) {
    try {
      switch (language) {
        case 'javascript': return await jsRunner.run(code, testCase);
        case 'python':     return await pythonRunner.run(code, testCase);
        case 'cpp':        return await cppRunner.run(code, testCase);
        default:
          return {
            success:      false,
            verdict:      'Unsupported Language',
            actualOutput: `"${language}" is not supported by this judge.`,
          };
      }
    } catch (err) {
      global.lastJudgeError = {
        message: err.message,
        stack: err.stack,
        language,
        time: new Date()
      };
      throw err;
    }
  }

  // ───────────────────────────────────────────────────────────────────────────
  // COMPARISON HELPERS — still used by jsRunner (VM path) and shared logic
  // ───────────────────────────────────────────────────────────────────────────

  /** Normalize any output string → canonical JSON string */
  normalizeOutput(output) {
    try {
      return JSON.stringify(eval('(' + output + ')'));        // eslint-disable-line no-eval
    } catch {
      return JSON.stringify(String(output).trim());
    }
  }

  /** Deep equality on two JSON strings (order-sensitive for arrays) */
  deepEqual(actualJsonStr, expectedJsonStr) {
    try {
      const a = JSON.parse(actualJsonStr);
      const e = JSON.parse(expectedJsonStr);
      return JSON.stringify(a) === JSON.stringify(e);
    } catch {
      return (
        String(actualJsonStr).trim().replace(/\s+/g, ' ') ===
        String(expectedJsonStr).trim().replace(/\s+/g, ' ')
      );
    }
  }
}

module.exports = new JudgeService();
