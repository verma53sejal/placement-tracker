const express = require("express");
const { runCode } = require("../controllers/runController");
const auth = require("../middleware/auth");

const router = express.Router();

// Auth required so we know who is running (useful for future rate-limiting),
// but nothing is persisted to the DB.
router.post("/", auth, runCode);

module.exports = router;
