const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  questions: [
    {
      questionText: String,
      options: [String],
      correctAnswer: Number,
    },
  ],
  passPercentage: {
    type: Number,
    default: 60, // ✅ admin can change
  },
  maxAttempts: {
    type: Number,
    default: 3, // ✅ admin can change
  },
});

module.exports = mongoose.model("Quiz", quizSchema);