const Problem = require("../models/Problem");

exports.getAllProblems = async (req, res, next) => {
  try {
    const problems = await Problem.find().select("-testCases").sort({ createdAt: 1 }).lean();
    res.json(problems);
  } catch (err) {
    next(err);
  }
};

exports.getProblemById = async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id).lean();
    if (!problem) return res.status(404).json({ message: "Problem not found" });
    res.json(problem);
  } catch (err) {
    next(err);
  }
};
