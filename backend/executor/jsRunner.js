'use strict';

/**
 * jsRunner.js — JavaScript code execution
 *
 * Primary:  Docker + node:18-alpine
 * Fallback: Node.js vm module (when Docker is unavailable)
 *
 * Both paths use the same LeetCode function-call evaluation approach:
 *   1. Extract function name from user code
 *   2. Spread testCase.input as function arguments
 *   3. JSON.stringify the result and compare with expectedOutput
 */

const { execFile } = require('child_process');
const { promisify } = require('util');
const vm = require('vm');
const fs = require('fs').promises;
const path = require('path');

const { isDockerAvailable, createSandbox, cleanup, runContainer } = require('./dockerRunner');

const IMAGE       = 'node:18-alpine';
const TIMEOUT_MS  = 7000;  // total Docker timeout (startup + 3s TLE guard)

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Execute JavaScript user code against one test case.
 * @returns {{ success: boolean, verdict?: string, actualOutput?: string }}
 */
async function run(userCode, testCase) {
  if (await isDockerAvailable()) {
    return runInDocker(userCode, testCase);
  }
  return runInVM(userCode, testCase);
}

// ─── Docker Path ─────────────────────────────────────────────────────────────

async function runInDocker(userCode, testCase) {
  const sandboxDir = await createSandbox();

  try {
    const funcName = extractFuncName(userCode);

    // Build the wrapper script.
    // testCase.input is a raw JS expression like "[2,7,11,15], 9"
    // which gets spread as arguments — identical to the VM approach.
    const wrapper = [
      '// ── User code ──────────────────────────────────',
      userCode,
      '',
      '// ── Judge driver ─────────────────────────────',
      '(function () {',
      '  try {',
      `    const __args = [${testCase.input}];`,
      `    const __result = ${funcName}(...__args);`,
      '    process.stdout.write(JSON.stringify(__result));',
      '  } catch (err) {',
      "    process.stderr.write('RUNTIME_ERROR:' + err.message);",
      '    process.exit(1);',
      '  }',
      '})();',
    ].join('\n');

    await fs.writeFile(path.join(sandboxDir, 'main.js'), wrapper, 'utf8');

    const res = await runContainer(
      IMAGE,
      sandboxDir,
      'timeout 3 node /sandbox/main.js',
      TIMEOUT_MS,
    );

    return classifyJsResult(res, testCase.expectedOutput);
  } finally {
    await cleanup(sandboxDir);
  }
}

// ─── VM Fallback ─────────────────────────────────────────────────────────────

function runInVM(userCode, testCase) {
  try {
    const funcName = extractFuncName(userCode);

    const script = new vm.Script(`
      ${userCode}
      const __args = [${testCase.input}];
      JSON.stringify(${funcName}(...__args));
    `);

    const ctx = vm.createContext({ console });
    const actualStr = script.runInContext(ctx, { timeout: 3000 });

    return compareOutput(actualStr, testCase.expectedOutput);
  } catch (err) {
    if (err.message && err.message.toLowerCase().includes('timed out')) {
      return { success: false, verdict: 'Time Limit Exceeded', actualOutput: 'TLE' };
    }
    return { success: false, verdict: 'Runtime Error', actualOutput: err.message };
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function extractFuncName(code) {
  // Handles: "function twoSum(...)"
  const m = code.match(/function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/);
  return m ? m[1] : 'solution';
}

function classifyJsResult(res, expectedOutput) {
  if (res.timedOut) {
    return { success: false, verdict: 'Time Limit Exceeded', actualOutput: 'TLE' };
  }

  // Detect runtime errors reported by the wrapper
  if (res.stderr && res.stderr.startsWith('RUNTIME_ERROR:')) {
    const msg = res.stderr.slice('RUNTIME_ERROR:'.length).trim();
    return { success: false, verdict: 'Runtime Error', actualOutput: msg };
  }

  // Any unexpected stderr (e.g. Node crash) without stdout = runtime error
  if (!res.stdout && res.stderr) {
    return {
      success: false,
      verdict: 'Runtime Error',
      actualOutput: res.stderr.slice(0, 300),
    };
  }

  return compareOutput(res.stdout, expectedOutput);
}

function normalizeOutput(output) {
  try {
    return JSON.stringify(eval('(' + output + ')'));        // eslint-disable-line no-eval
  } catch {
    return JSON.stringify(String(output).trim());
  }
}

function compareOutput(actualStr, expectedOutput) {
  const expectedStr = normalizeOutput(expectedOutput);
  try {
    const match =
      JSON.stringify(JSON.parse(actualStr)) ===
      JSON.stringify(JSON.parse(expectedStr));
    if (match) return { success: true };
  } catch {
    if (actualStr.trim() === expectedStr.trim()) return { success: true };
  }
  return { success: false, verdict: 'Wrong Answer', actualOutput: actualStr };
}

module.exports = { run };
