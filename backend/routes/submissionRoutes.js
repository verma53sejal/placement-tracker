const express = require("express");
const { submitProblem } = require("../controllers/submissionController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, submitProblem);

module.exports = router;
