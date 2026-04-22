const mongoose = require("mongoose");

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ["Easy", "Medium", "Hard"],
    required: true
  },
  tags: [{
    type: String
  }],
  starterCode: {
    javascript: { type: String, default: "" },
    python: { type: String, default: "" },
    cpp: { type: String, default: "" }
  },
  sampleTestCases: [{
    input: String,
    expectedOutput: String
  }],
  hiddenTestCases: [{
    input: String,
    expectedOutput: String
  }],
  isDaily: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model("Problem", problemSchema);
