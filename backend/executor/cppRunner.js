'use strict';

/**
 * cppRunner.js — C++ code execution via Docker (gcc:13)
 *
 * Execution model (LeetCode function-call style):
 *   1. Parse user's C++ function signature → extract returnType, funcName, param types
 *   2. Generate a complete main.cpp:
 *        - Fixed C++ parser boilerplate  (handles int, bool, string, vector<int>,
 *          vector<long long>, vector<string>, vector<vector<int>>)
 *        - User's Solution class  (embedded verbatim)
 *        - Generated main()  (type-aware: calls the right parse/print funcs)
 *   3. Write main.cpp + input.txt to sandbox directory
 *   4. Stage A — Compile:  docker run gcc:13 g++ ... → detect Compile Error
 *   5. Stage B — Run:      docker run gcc:13 ./main < input.txt → detect TLE / RE / WA
 *
 * Both Docker stages share the SAME sandbox volume so the compiled binary
 * is available to Stage B without a second copy.
 */

const fs   = require('fs').promises;
const path = require('path');
const { isDockerAvailable, createSandbox, cleanup, runContainer } = require('./dockerRunner');

const IMAGE           = 'gcc:13';
const COMPILE_TIMEOUT = 20000;  // 20 s — first run may download layers
const RUN_TIMEOUT     = 8000;   // 8 s  — 2 s TLE guard + Docker overhead

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * @returns {{ success: boolean, verdict?: string, actualOutput?: string }}
 */
async function run(userCode, testCase) {
  if (!(await isDockerAvailable())) {
    return {
      success:      false,
      verdict:      'Execution Error',
      actualOutput: 'Docker is required for C++ execution but is not available.',
    };
  }

  const sandboxDir = await createSandbox();

  try {
    // 1. Parse signature
    const sig = extractSignature(userCode);
    if (!sig) {
      return {
        success:      false,
        verdict:      'Compile Error',
        actualOutput: 'Could not find a valid public method inside class Solution.',
      };
    }

    // 2. Generate main.cpp
    const mainCpp = generateMainCpp(userCode, sig);
    await fs.writeFile(path.join(sandboxDir, 'main.cpp'), mainCpp, 'utf8');

    // 3. Write input (testCase.input as raw stdin to the program)
    await fs.writeFile(path.join(sandboxDir, 'input.txt'), testCase.input, 'utf8');

    // ── Stage A: Compile ───────────────────────────────────────────────────
    const compileRes = await runContainer(
      IMAGE,
      sandboxDir,
      'g++ -O2 -std=c++17 /sandbox/main.cpp -o /sandbox/main 2>&1',
      COMPILE_TIMEOUT,
    );

    if (compileRes.timedOut) {
      return { success: false, verdict: 'Compile Error', actualOutput: 'Compilation timed out.' };
    }
    // g++ exits non-zero on errors; stdout has the merged stderr (2>&1)
    if (compileRes.exitCode !== 0 || compileRes.stdout.length > 0) {
      // Double-check: if the binary was still produced despite warnings, allow it
      const binaryExists = await fs.access(path.join(sandboxDir, 'main')).then(() => true).catch(() => false);
      if (!binaryExists) {
        return {
          success:      false,
          verdict:      'Compile Error',
          actualOutput: compileRes.stdout.slice(0, 600) || 'Unknown compilation error.',
        };
      }
    }

    // ── Stage B: Run ───────────────────────────────────────────────────────
    const runRes = await runContainer(
      IMAGE,
      sandboxDir,
      'timeout 2 /sandbox/main < /sandbox/input.txt',
      RUN_TIMEOUT,
    );

    return classifyRunResult(runRes, testCase.expectedOutput);

  } finally {
    await cleanup(sandboxDir);
  }
}

// ─── Run Result Classifier ────────────────────────────────────────────────────

function classifyRunResult(res, expectedOutput) {
  if (res.timedOut) {
    return { success: false, verdict: 'Time Limit Exceeded', actualOutput: 'TLE' };
  }

  // `timeout` exits with code 124 when it kills the process
  if (res.exitCode === 124) {
    return { success: false, verdict: 'Time Limit Exceeded', actualOutput: 'TLE' };
  }

  if (res.exitCode !== 0) {
    const msg = (res.stderr || res.stdout || 'Non-zero exit code.').slice(0, 400);
    return { success: false, verdict: 'Runtime Error', actualOutput: msg };
  }

  return compareOutput(res.stdout, expectedOutput);
}

function compareOutput(actualStr, expectedOutput) {
  const normalize = (s) => {
    try { return JSON.stringify(JSON.parse(s)); } catch { return String(s).trim().replace(/\s+/g, ' '); }
  };
  if (normalize(actualStr) === normalize(expectedOutput)) return { success: true };
  return { success: false, verdict: 'Wrong Answer', actualOutput: actualStr };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SIGNATURE EXTRACTOR
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Supported param/return types:
 *   int, long long, bool, string,
 *   vector<int>, vector<long long>, vector<string>, vector<vector<int>>
 */
const KNOWN_RETURN_TYPES = new Set([
  'int', 'long long', 'bool', 'string', 'void',
  'vector<int>', 'vector<long long>', 'vector<string>',
  'vector<vector<int>>', 'vector<vector<string>>',
]);

function normalizeType(t) {
  return t.replace(/\bconst\b/g, '').replace(/&/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Extract { returnType, funcName, params: string[] } from the user's C++ code.
 * Looks for any method inside class Solution (skips constructors).
 */
function extractSignature(code) {
  // Strip comments
  const clean = code
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  // Regex: captures returnType (including vector<...>), funcName, paramList
  // Handles nested templates like vector<vector<int>>
  const METHOD_RE =
    /\b((?:vector\s*<[^(]*?>|long\s+long|[a-zA-Z_]\w*)\s+)([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*(?:const\s*)?\{/gm;

  let match;
  while ((match = METHOD_RE.exec(clean)) !== null) {
    const rawReturn = normalizeType(match[1]);
    const funcName  = match[2].trim();
    const paramStr  = match[3].trim();

    // Skip constructors, main, and types we can't handle
    if (funcName === 'Solution' || funcName === 'main') continue;
    if (!KNOWN_RETURN_TYPES.has(rawReturn)) continue;

    const params = paramStr ? parseParamList(paramStr) : [];
    return { returnType: rawReturn, funcName, params };
  }

  return null;
}

/**
 * Parse "vector<int>& nums, int target" → ["vector<int>", "int"]
 * Correctly handles nested templates (depth tracking on < >).
 */
function parseParamList(paramStr) {
  const chunks = [];
  let depth = 0, curr = '';

  for (const ch of paramStr) {
    if      (ch === '<') { depth++; curr += ch; }
    else if (ch === '>') { depth--; curr += ch; }
    else if (ch === ',' && depth === 0) { chunks.push(curr.trim()); curr = ''; }
    else { curr += ch; }
  }
  if (curr.trim()) chunks.push(curr.trim());

  return chunks.map(chunk => {
    // "vector<int>& nums"  → "vector<int>"
    // "int target"         → "int"
    const cleaned = normalizeType(chunk);           // strips & and const
    const m = cleaned.match(/^(.*?)\s+\w+$/);      // remove trailing var name
    return m ? normalizeType(m[1]) : cleaned;
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN.CPP GENERATOR
// ═══════════════════════════════════════════════════════════════════════════════

/** Map C++ param type → parser function name */
const PARSE_FUNC = {
  'int':               '_parseInt',
  'long long':         '_parseLong',
  'bool':              '_parseBool',
  'string':            '_parseStr',
  'vector<int>':       '_parseVecInt',
  'vector<long long>': '_parseVecLong',
  'vector<string>':    '_parseVecStr',
  'vector<vector<int>>': '_parseVecVecInt',
};

/** Generate the main() body lines given params */
function genParseLines(params) {
  const lines = [];
  params.forEach((type, i) => {
    if (i > 0) lines.push(`  _skipSep(_s, _p);`);
    const fn = PARSE_FUNC[type] || '_parseInt';
    lines.push(`  ${type} _a${i} = ${fn}(_s, _p);`);
  });
  return lines.join('\n');
}

/** Generate the sol.funcName(...) call */
function genCallExpr(funcName, params) {
  return `_sol.${funcName}(${params.map((_, i) => `_a${i}`).join(', ')})`;
}

/** Generate the output printing code for a given return type */
function genPrintCode(varName, returnType) {
  switch (returnType) {
    case 'int':
    case 'long long':         return `  std::cout << ${varName} << "\\n";`;
    case 'bool':              return `  std::cout << (${varName} ? "true" : "false") << "\\n";`;
    case 'string':            return `  std::cout << "\\"" << ${varName} << "\\"\\n";`;
    case 'vector<int>':
    case 'vector<long long>': return `  _printVecNum(${varName});`;
    case 'vector<string>':    return `  _printVecStr(${varName});`;
    case 'vector<vector<int>>': return `  _printVecVecInt(${varName});`;
    case 'vector<vector<string>>': return `  _printVecVecStr(${varName});`;
    default:                  return `  std::cout << ${varName} << "\\n";`;
  }
}

/**
 * Assemble a complete, self-contained main.cpp from:
 *   - fixed C++ parser/printer boilerplate
 *   - user's Solution class
 *   - a generated main() specific to this signature
 */
function generateMainCpp(userCode, sig) {
  const { returnType, funcName, params } = sig;
  const parseLines = genParseLines(params);
  const callExpr   = genCallExpr(funcName, params);
  const printCode  = genPrintCode('_r', returnType);

  return `
#include <bits/stdc++.h>
using namespace std;

// ═══ Parser/Printer Utilities (prefixed _  to avoid clash with user code) ═════

static void _skipWs(const string& s, size_t& p) {
  while (p < s.size() && isspace((unsigned char)s[p])) p++;
}
static void _skipSep(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p < s.size() && s[p] == ',') p++;
  _skipWs(s, p);
}

// ── Scalar parsers ─────────────────────────────────────────────────────────

static long long _parseLong(const string& s, size_t& p) {
  _skipWs(s, p);
  bool neg = p < s.size() && s[p] == '-';
  if (neg) p++;
  long long v = 0;
  while (p < s.size() && isdigit((unsigned char)s[p])) v = v * 10 + (s[p++] - '0');
  return neg ? -v : v;
}
static int  _parseInt(const string& s, size_t& p) { return (int)_parseLong(s, p); }
static bool _parseBool(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p + 4 <= s.size() && s.substr(p, 4) == "true")  { p += 4; return true; }
  if (p + 5 <= s.size() && s.substr(p, 5) == "false") { p += 5; return false; }
  return (bool)_parseLong(s, p);
}
static string _parseStr(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p >= s.size()) return "";
  char q = s[p];
  if (q != '"' && q != 39 /* single quote */) {
    // Unquoted — read until comma or closing bracket
    string v;
    while (p < s.size() && s[p] != ',' && s[p] != ']' && s[p] != ')') v += s[p++];
    return v;
  }
  p++;
  string v;
  while (p < s.size() && s[p] != q) {
    if (s[p] == '\\\\') p++;   // skip escape char
    if (p < s.size()) v += s[p++];
  }
  if (p < s.size()) p++;  // consume closing quote
  return v;
}

// ── Vector parsers ─────────────────────────────────────────────────────────

static vector<int> _parseVecInt(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p < s.size() && s[p] == '[') p++;
  vector<int> v;
  while (p < s.size() && s[p] != ']') {
    _skipWs(s, p);
    if (s[p] == ']') break;
    v.push_back(_parseInt(s, p));
    _skipWs(s, p);
    if (p < s.size() && s[p] == ',') p++;
  }
  if (p < s.size()) p++;  // consume ']'
  return v;
}
static vector<long long> _parseVecLong(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p < s.size() && s[p] == '[') p++;
  vector<long long> v;
  while (p < s.size() && s[p] != ']') {
    _skipWs(s, p);
    if (s[p] == ']') break;
    v.push_back(_parseLong(s, p));
    _skipWs(s, p);
    if (p < s.size() && s[p] == ',') p++;
  }
  if (p < s.size()) p++;
  return v;
}
static vector<string> _parseVecStr(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p < s.size() && s[p] == '[') p++;
  vector<string> v;
  while (p < s.size() && s[p] != ']') {
    _skipWs(s, p);
    if (s[p] == ']') break;
    v.push_back(_parseStr(s, p));
    _skipWs(s, p);
    if (p < s.size() && s[p] == ',') p++;
  }
  if (p < s.size()) p++;
  return v;
}
static vector<vector<int>> _parseVecVecInt(const string& s, size_t& p) {
  _skipWs(s, p);
  if (p < s.size() && s[p] == '[') p++;
  vector<vector<int>> v;
  while (p < s.size() && s[p] != ']') {
    _skipWs(s, p);
    if (s[p] == ']') break;
    v.push_back(_parseVecInt(s, p));
    _skipWs(s, p);
    if (p < s.size() && s[p] == ',') p++;
  }
  if (p < s.size()) p++;
  return v;
}

// ── Printers ──────────────────────────────────────────────────────────────

template<typename T>
static void _printVecNum(const vector<T>& v) {
  cout << "[";
  for (size_t i = 0; i < v.size(); i++) { if (i) cout << ","; cout << v[i]; }
  cout << "]\\n";
}
static void _printVecStr(const vector<string>& v) {
  cout << "[";
  for (size_t i = 0; i < v.size(); i++) {
    if (i) cout << ",";
    cout << "\\"" << v[i] << "\\"";
  }
  cout << "]\\n";
}
static void _printVecVecInt(const vector<vector<int>>& v) {
  cout << "[";
  for (size_t i = 0; i < v.size(); i++) {
    if (i) cout << ",";
    cout << "[";
    for (size_t j = 0; j < v[i].size(); j++) { if (j) cout << ","; cout << v[i][j]; }
    cout << "]";
  }
  cout << "]\\n";
}
static void _printVecVecStr(const vector<vector<string>>& v) {
  cout << "[";
  for (size_t i = 0; i < v.size(); i++) {
    if (i) cout << ",";
    cout << "[";
    for (size_t j = 0; j < v[i].size(); j++) {
      if (j) cout << ",";
      cout << "\\"" << v[i][j] << "\\"";
    }
    cout << "]";
  }
  cout << "]\\n";
}

// ═══ User's Solution ══════════════════════════════════════════════════════════

${userCode}

// ═══ Judge Driver (auto-generated for: ${funcName}) ══════════════════════════

int main() {
  ios_base::sync_with_stdio(false);
  cin.tie(NULL);

  string _s;
  getline(cin, _s);
  size_t _p = 0;

${parseLines}

  Solution _sol;
  ${returnType !== 'void' ? `auto _r = ${callExpr};` : `${callExpr};`}

${returnType !== 'void' ? printCode : '  // void return — nothing to print'}

  return 0;
}
`.trimStart();
}

module.exports = { run };
