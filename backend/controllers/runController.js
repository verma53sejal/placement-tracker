const Problem = require("../models/Problem");
const judgeService = require("../services/judgeService");

/**
 * POST /api/run
 *
 * Runs the user's code against sample test cases (and optionally hidden ones).
 * Returns detailed per-case results so the user can debug.
 * ⚠️  Does NOT write anything to the database.
 */
exports.runCode = async (req, res, next) => {
  const { problemId, code, language, includeHidden = false } = req.body;

  if (!problemId || !code || !language) {
    return res.status(400).json({ message: "problemId, code, and language are required." });
  }

  try {
    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: "Problem not found." });

    // By default run only sample test cases so the user gets fast feedback.
    // Set includeHidden: true in the request body to also run hidden cases.
    const testCases = includeHidden
      ? [...problem.sampleTestCases, ...problem.hiddenTestCases]
      : problem.sampleTestCases;

    if (testCases.length === 0) {
      return res.status(422).json({ message: "No test cases available for this problem." });
    }

    // Run ALL test cases (no early exit) — pure in-memory, no DB writes
    const runResult = await judgeService.evaluateAll(code, language, testCases);

    // Shape: { passed, total, allPassed, results: [{testCaseIndex, status, input?, expected?, got?}] }
    return res.status(200).json(runResult);
  } catch (err) {
    next(err);
  }
};
