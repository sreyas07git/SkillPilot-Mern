const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    progressPercent: {
      type: Number,
      default: 0,
    },

    // ✅ NEW FIELD (IMPORTANT)
    attemptsLeft: {
      type: Number,
      default: 3, // each user gets 3 quiz attempts
    },

    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    lockedUntil: {
  type: Date,
  default: null,
},
  quizPassed: {
  type: Boolean,
  default: false,
},
  },
  { timestamps: true }

);

module.exports = mongoose.models.Progress|| mongoose.model("Progress", progressSchema);