const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: { type: String, required: true, unique: true },

    password: { type: String, required: true },


    role: {
      type: String,
      enum: ["employee", "admin"],
      default: "employee",
    },

    lastActive: {
      type: Date,
      default: Date.now,
    },

    // ✅ ADD THIS: Completed Courses
    completedCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],

    // ✅ ADD THIS: Auto detected skills
    skills: {
      type: [String],
      default: [],
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },

    
  },

  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);