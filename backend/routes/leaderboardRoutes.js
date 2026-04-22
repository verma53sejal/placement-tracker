const express = require("express");
const { getLeaderboard } = require("../controllers/leaderboardController");

const router = express.Router();

router.get("/", getLeaderboard); // optionally auth if we only want logged-in users to see

module.exports = router;
