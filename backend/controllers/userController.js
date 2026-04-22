const User = require("../models/User");
const Streak = require("../models/Streak");

exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user;
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const streak = await Streak.findOne({ userId });

    res.json({
      username: user.username,
      email: user.email,
      xp: user.xp,
      level: user.level,
      credits: user.credits,
      totalSolved: user.totalSolved,
      streak: streak ? streak.currentStreak : 0,
      longestStreak: streak ? streak.longestStreak : 0
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const { username, email } = req.body;
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (username) user.username = username;
    if (email) user.email = email;

    await user.save();
    res.json({ message: "Profile updated successfully", username: user.username, email: user.email });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
