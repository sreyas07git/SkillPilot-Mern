const mongoose = require("mongoose");

const aptitudeQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },

    options: {
      type: [String],
      required: true,
    },

    correctAnswer: {
      type: Number, // index of option (0,1,2,3)
      required: true,
    },

    category: {
      type: String,
      enum: ["quantitative", "logical", "verbal"],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "AptitudeQuestion",
  aptitudeQuestionSchema
);