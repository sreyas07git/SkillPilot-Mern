const mongoose = require("mongoose");

const interviewResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* ================= INTERVIEW CONFIG ================= */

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
    },

    /* ================= PERFORMANCE ================= */

    totalQuestions: {
      type: Number,
      required: true,
    },

    answered: {
      type: Number,
      required: true,
    },

    skipped: {
      type: Number,
      required: true,
    },

    score: {
      type: Number, // percentage
      required: true,
    },

    status: {
      type: String,
      enum: ["Excellent", "Good", "Average", "Needs Improvement"],
      default: "Needs Improvement",
    },

    /* ================= AI FEEDBACK ================= */

    strengths: String,
    weaknesses: String,
    suggestion: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewResult", interviewResultSchema);