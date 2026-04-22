const Submission = require("../models/Submission");
const User = require("../models/User");
const Streak = require("../models/Streak");
const Problem = require("../models/Problem");
const judgeService = require("../services/judgeService");

exports.submitProblem = async (req, res, next) => {
  const { problemId, code, language, timeSpent } = req.body;
  const userId = req.user;

  try {
    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    // 1. Run the Backend Judge Engine
    // We run against both sample and hidden test cases for full validation
    const combinedTestCases = [...problem.sampleTestCases, ...problem.hiddenTestCases];
    const judgeResult = await judgeService.evaluate(code, language, combinedTestCases);

    const isAccepted = judgeResult.verdict === "Accepted";

    // 2. Create the Detailed Submission
    const newSubmission = new Submission({
      userId,
      problemId,
      status: isAccepted ? "correct" : "incorrect", 
      verdict: judgeResult.verdict,
      passCount: judgeResult.passedCount,
      totalCount: judgeResult.totalCount,
      failDetails: judgeResult.failDetails,
      language: language || "javascript",
      code: code || "",
      timeSpent: timeSpent || 0
    });
    await newSubmission.save();

    // 3. If Accepted -> Update User Stats (Credits, XP, Streak)
    if (isAccepted) {
      const user = await User.findById(userId);
      user.totalSolved += 1;
      user.credits += 10;
      
      let xpGained = 0;
      if (problem.difficulty === "Easy") xpGained = 10;
      else if (problem.difficulty === "Medium") xpGained = 20;
      else if (problem.difficulty === "Hard") xpGained = 40;
      
      user.xp = (user.xp || 0) + xpGained;
      user.level = Math.floor(user.xp / 100);
      await user.save();

      // Update Streak
      let streak = await Streak.findOne({ userId });
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!streak) {
        streak = new Streak({ userId, currentStreak: 1, longestStreak: 1, lastSolvedDate: today });
      } else {
        const lastSolved = new Date(streak.lastSolvedDate);
        lastSolved.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil(Math.abs(today - lastSolved) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          streak.currentStreak += 1;
          if (streak.currentStreak > streak.longestStreak) streak.longestStreak = streak.currentStreak;
        } else if (diffDays > 1) {
          streak.currentStreak = 1;
        }
        streak.lastSolvedDate = today;
      }
      await streak.save();
    }

    // 4. Return detailed Judge response
    res.status(200).json({ 
      verdict: judgeResult.verdict,
      passed: judgeResult.passedCount,
      total: judgeResult.totalCount,
      failedCase: judgeResult.failDetails,
      submission: newSubmission
    });

  } catch (err) {
    next(err);
  }
};
