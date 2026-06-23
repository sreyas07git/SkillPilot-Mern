const Enrollment = require("../models/Enrollment");

// ✅ Start a course
exports.startCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment) {
      return res.status(404).json({ message: "You are not enrolled in this course" });
    }

    enrollment.status = "in progress";
    await enrollment.save();

    res.json({ message: "🚀 Course started successfully" });
  } catch (err) {
    console.error("Error starting course:", err.message);
    res.status(500).json({ message: "❌ Failed to start course" });
  }
};

// ✅ Complete a course
exports.completeCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    enrollment.status = "completed";
    enrollment.completed = true;
    await enrollment.save();

    res.json({ message: "🎉 Course marked as completed" });
  } catch (err) {
    console.error("Error completing course:", err.message);
    res.status(500).json({ message: "❌ Failed to complete course" });
  }
};

// ✅ Get user progress
exports.getUserProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const progress = await Enrollment.find({ userId }).populate("courseId");
    res.json(progress);
  } catch (err) {
    console.error("Error fetching progress:", err.message);
    res.status(500).json({ message: "❌ Failed to fetch progress" });
  }
};
