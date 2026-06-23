const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  status: {
    type: String,
    enum: ["not started", "in progress", "completed"],
    default: "not started",
  },

  progress: {
    type: Number,
    default: 0,
  },

  completedLessons: {
    type: [Number],
    default: [],
  },

  completed: { type: Boolean, default: false }

}, { timestamps: true

});

module.exports = mongoose.model("Enrollment", enrollmentSchema);
