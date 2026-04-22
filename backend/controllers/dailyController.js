const Problem = require("../models/Problem");

exports.getDailyProblem = async (req, res) => {
  try {
    let dailyProblem = await Problem.findOne({ isDaily: true });
    
    // Fallback if no problem is explicitly marked as 'daily'
    if (!dailyProblem) {
      const allProblems = await Problem.find();
      if (allProblems.length > 0) {
        // Just pick one randomly to act as daily for now
        const randomIndex = Math.floor(Math.random() * allProblems.length);
        dailyProblem = allProblems[randomIndex];
        // Mark it as daily
        dailyProblem.isDaily = true;
        await dailyProblem.save();
      }
    }

    if (!dailyProblem) return res.status(404).json({ message: "No problems available." });
    
    res.json(dailyProblem);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
