const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const mongoose = require("mongoose");


// ===============================
// ENROLL IN COURSE
// ===============================
exports.enrollInCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    let { courseId } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID"
      });
    }

    courseId = new mongoose.Types.ObjectId(courseId);

    // Check course exists
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    // Remove corrupted enrollments
    await Enrollment.deleteMany({
      userId,
      courseId: { $exists: false }
    });

    // Check duplicate
    const existing = await Enrollment.findOne({
      userId,
      courseId
    });

    if (existing) {
      return res.status(400).json({
        message: "Already enrolled in this course"
      });
    }

    // Create enrollment
    const enrollment = new Enrollment({
      userId,
      courseId,
      completed: false
    });

    await enrollment.save();

    res.json({
      success: true,
      message: "Enrolled successfully"
    });

  } catch (err) {

    console.error("Enroll Error:", err);

    res.status(500).json({
      message: "Enrollment failed",
      error: err.message
    });
  }
};


// ===============================
// GET ENROLLED COURSES
// ===============================
exports.getEnrolledCourses = async (req, res) => {
  try {

    const userId = req.user.id;

    const enrolled = await Enrollment
      .find({ userId })
      .populate("courseId");

    const formatted = enrolled.map(e => ({
      _id: e.courseId._id,
      title: e.courseId.title,
      description: e.courseId.description,
      level: e.courseId.level,
      completed: e.completed
    }));

    res.json(formatted);

  } catch (err) {

    console.error("Get Enrolled Error:", err);

    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};


// ===============================
// MARK COURSE COMPLETED
// ===============================
exports.markCourseCompleted = async (req, res) => {
  try {

    const userId = req.user.id;
    const { courseId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID"
      });
    }

    const enrollment = await Enrollment.findOne({
      userId,
      courseId
    });

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found"
      });
    }

    enrollment.completed = true;

    await enrollment.save();

    res.json({
      success: true,
      message: "Course marked as completed"
    });

  } catch (err) {

    console.error("Complete Error:", err);

    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};
