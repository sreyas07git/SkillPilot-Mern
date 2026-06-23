const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  videoUrl: {
    type: String,
  },
  notesUrl: {
    type: String,
  },
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },

    category: {
      type: String,
      default: "Development",
    },

    skills: [String],
    lessons: Array,
    
    lessons: [lessonSchema], // ✅ IMPORTANT
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
