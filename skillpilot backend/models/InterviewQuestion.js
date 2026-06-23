const mongoose = require("mongoose");

const interviewQuestionSchema = new mongoose.Schema({

  question: {
    type: String,
    required: true,
  },

  type: {
    type: String,
    enum: ["technical", "hr", "system", "rapid"],
    required: true,
  },

  role: {
    type: String,
    enum: ["frontend", "backend", "datascience", "devops", "mobile"],
    required: true,
  },

  experience: {
    type: String,
    enum: ["fresher", "junior", "mid", "senior"],
    required: true,
  }

}, { timestamps: true });

module.exports = mongoose.model("InterviewQuestion", interviewQuestionSchema);