require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const app = express();

// DEBUG: Global error log for the assistant to inspect
global.lastJudgeError = null;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map(origin => origin.trim())
    : ["http://localhost:3000", "http://localhost:5000"],
  credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/problems", require("./routes/problemRoutes"));
app.use("/api/submissions", require("./routes/submissionRoutes"));
app.use("/api/run", require("./routes/runRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/leaderboard", require("./routes/leaderboardRoutes"));
app.use("/api/daily", require("./routes/dailyRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

app.get("/api/debug-judge", (req, res) => {
  res.json({ lastError: global.lastJudgeError });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Global Error:", err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
