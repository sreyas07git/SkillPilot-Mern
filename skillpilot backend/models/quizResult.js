const mongoose = require("mongoose");
const quizResultSchema = new mongoose.Schema(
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
        score: Number,
        total: Number,
        percentage: Number,
        passed: Boolean,
        attemptNumber: Number,
        submittedAt: {
  type: Date,
  default: null,
  timestamps: true,
},
});
module.exports = mongoose.model("QuizResult", quizResultSchema);