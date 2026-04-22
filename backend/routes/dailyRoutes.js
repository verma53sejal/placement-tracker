const express = require("express");
const { getDailyProblem } = require("../controllers/dailyController");

const router = express.Router();

router.get("/", getDailyProblem);

module.exports = router;
