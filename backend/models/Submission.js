const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Problem",
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ["correct", "incorrect", "pending"],
    default: "pending"
  },
  verdict: {
    type: String,
    enum: [
      "Accepted",
      "Wrong Answer",
      "Runtime Error",
      "Time Limit Exceeded",
      "Compile Error",
      "Execution Error",
      "Unsupported Language",
      "Pending"
    ],
    default: "Pending"
  },
  passCount: { type: Number, default: 0 },
  totalCount: { type: Number, default: 0 },
  failDetails: {
    input: String,
    expected: String,
    got: String
  },
  language: {
    type: String,
    default: "javascript"
  },
  code: {
    type: String,
    required: true
  },
  timeSpent: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model("Submission", submissionSchema);
