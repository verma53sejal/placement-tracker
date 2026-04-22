const User = require("../models/User");

exports.getLeaderboard = async (req, res) => {
  const sortBy = req.query.sortBy || "credits"; // default sort by credits

  try {
    const sortConfig = {};
    sortConfig[sortBy] = -1; // descending order

    const users = await User.find()
      .select("username credits totalSolved level")
      .sort(sortConfig)
      .limit(100); // top 100

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
