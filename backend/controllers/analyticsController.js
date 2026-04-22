const Submission = require("../models/Submission");
const Problem = require("../models/Problem");
const User = require("../models/User");
const Streak = require("../models/Streak");

exports.getAnalytics = async (req, res) => {
  const userId = req.user;

  try {
    const user = await User.findById(userId);
    const streak = await Streak.findOne({ userId });

    // 1. Heatmap Data -> Aggregate correct submissions by day
    const heatmapAggregation = await Submission.aggregate([
      { $match: { userId: user._id, status: "correct" } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          count: 1
        }
      }
    ]);

    // 2. Accuracy Calculation
    const totalSubmissions = await Submission.countDocuments({ userId: user._id });
    const correctSubmissions = await Submission.countDocuments({ userId: user._id, status: "correct" });
    const accuracy = totalSubmissions > 0 ? ((correctSubmissions / totalSubmissions) * 100).toFixed(1) : 0;

    // 3. Weak Topics -> Count topics of incorrect submissions
    // First, get all incorrect submissions
    const incorrectSubmissions = await Submission.find({ userId: user._id, status: "incorrect" });
    
    // Fallback topic tracking for problem strings if they don't match ObjectId
    const weakTopicsMap = {};
    for (const sub of incorrectSubmissions) {
      // Find problem
      let problem;
      try {
         problem = await Problem.findById(sub.problemId);
      } catch (e) {
         // Invalid object id, skip
         continue;
      }
      if (problem && problem.tags) {
        problem.tags.forEach(tag => {
          weakTopicsMap[tag] = (weakTopicsMap[tag] || 0) + 1;
        });
      }
    }

    // Convert to sorted array
    const weakTopics = Object.keys(weakTopicsMap)
      .map(topic => ({ topic, count: weakTopicsMap[topic] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // top 5 weak topics

    res.json({
      heatmap: heatmapAggregation,
      accuracy: Number(accuracy),
      weakTopics,
      totalSolved: user.totalSolved,
      credits: user.credits,
      currentStreak: streak ? streak.currentStreak : 0
    });

  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
