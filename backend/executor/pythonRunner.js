'use strict';

/**
 * pythonRunner.js — Python 3 code execution via Docker
 *
 * Uses python:3.11-slim image.
 *
 * Execution model mirrors the JS runner — LeetCode function-call style:
 *   1. Extract method name from "def XXX(self, ..." in the user's Solution class
 *   2. Parse testCase.input with ast.literal_eval() wrapped in a tuple
 *      e.g.  "[2,7,11,15], 9"  →  ast.literal_eval("([2,7,11,15], 9,)")  →  ([2,7,11,15], 9)
 *   3. Call sol.methodName(*args) and print json.dumps(result)
 */

const fs   = require('fs').promises;
const path = require('path');
const { isDockerAvailable, createSandbox, cleanup, runContainer } = require('./dockerRunner');

const IMAGE      = 'python:3.11-slim';
const TIMEOUT_MS = 8000;  // Docker overhead + 3s TLE guard

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * @returns {{ success: boolean, verdict?: string, actualOutput?: string }}
 */
async function run(userCode, testCase) {
  if (!(await isDockerAvailable())) {
    return {
      success:      false,
      verdict:      'Execution Error',
      actualOutput: 'Docker is required for Python execution but is not available.',
    };
  }

  const sandboxDir = await createSandbox();

  try {
    const methodName = extractMethodName(userCode);
    const wrapper    = buildWrapper(userCode, methodName, testCase.input);

    await fs.writeFile(path.join(sandboxDir, 'main.py'), wrapper, 'utf8');

    const res = await runContainer(
      IMAGE,
      sandboxDir,
      'timeout 3 python3 /sandbox/main.py',
      TIMEOUT_MS,
    );

    return classifyResult(res, testCase.expectedOutput);
  } finally {
    await cleanup(sandboxDir);
  }
}

// ─── Wrapper Generator ───────────────────────────────────────────────────────

function extractMethodName(code) {
  // Matches "def twoSum(self, ..." inside class Solution
  const m = code.match(/def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(\s*self/);
  return m ? m[1] : 'solve';
}

/**
 * Build a complete Python script that:
 *   - Includes the user's Solution class
 *   - Parses the multi-argument testCase input via ast.literal_eval
 *   - Calls the right method and prints JSON output
 */
function buildWrapper(userCode, methodName, rawInput) {
  // Escape backslashes and triple-quote chars in raw input for safe embedding
  const safeInput = rawInput.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"');

  return `
import sys, json, ast
from typing import List, Optional, Tuple, Dict, Set

# ── User's Solution ──────────────────────────────────────────────────────────
${userCode}

# ── Judge driver ─────────────────────────────────────────────────────────────
def _run():
    raw = """${safeInput}"""

    # Parse multi-arg inputs like "[2,7,11,15], 9" into a tuple of args
    try:
        args = ast.literal_eval(f"({raw},)")
    except Exception as parse_err:
        try:
            # Fallback: treat as a single argument
            args = (ast.literal_eval(raw),)
        except Exception:
            sys.stderr.write(f"PARSE_ERROR: {parse_err}\\n")
            sys.exit(1)

    sol = Solution()
    try:
        result = getattr(sol, "${methodName}")(*args)
    except Exception as e:
        sys.stderr.write(f"RUNTIME_ERROR:{e}\\n")
        sys.exit(1)

    # Output as compact JSON (no spaces after separators for consistent comparison)
    sys.stdout.write(json.dumps(result, separators=(',', ':')))

_run()
`.trimStart();
}

// ─── Result Classifier ───────────────────────────────────────────────────────

function classifyResult(res, expectedOutput) {
  if (res.timedOut) {
    return { success: false, verdict: 'Time Limit Exceeded', actualOutput: 'TLE' };
  }

  if (res.stderr) {
    if (res.stderr.startsWith('RUNTIME_ERROR:')) {
      return {
        success:      false,
        verdict:      'Runtime Error',
        actualOutput: res.stderr.slice('RUNTIME_ERROR:'.length).trim().slice(0, 300),
      };
    }
    if (res.stderr.startsWith('PARSE_ERROR:')) {
      return {
        success:      false,
        verdict:      'Runtime Error',
        actualOutput: 'Input parse failed: ' + res.stderr.slice('PARSE_ERROR:'.length).trim(),
      };
    }
    // Unhandled stderr (e.g. SyntaxError, ImportError from Python interpreter)
    if (!res.stdout) {
      return {
        success:      false,
        verdict:      'Runtime Error',
        actualOutput: res.stderr.slice(0, 400),
      };
    }
  }

  return compareOutput(res.stdout, expectedOutput);
}

function compareOutput(actualStr, expectedOutput) {
  const normalize = (s) => {
    try { return JSON.stringify(JSON.parse(s)); } catch { return String(s).trim(); }
  };

  const actual   = normalize(actualStr);
  const expected = normalize(expectedOutput);

  if (actual === expected) return { success: true };
  return { success: false, verdict: 'Wrong Answer', actualOutput: actualStr };
}

module.exports = { run };
