const express = require("express");

const {
  getAllUsers,
  getAllEnrollments,
  getCourseStats,
} = require("../controllers/adminController");

const { verifyToken, verifyAdmin } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

const Course = require("../models/Course");
const QuizResult = require("../models/quizResult");

// ✅ ADD THESE (For Analytics)
const User = require("../models/User");
const InterviewResult = require("../models/InterviewResult");
const AptitudeResult = require("../models/AptitudeResult");
const Enrollment = require("../models/Enrollment");

const router = express.Router();


// ================= USERS =================

// Get all users
router.get("/users", verifyToken, verifyAdmin, getAllUsers);

// Get all enrollments
router.get("/enrollments", verifyToken, verifyAdmin, getAllEnrollments);

//Delete user

const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user" });
  }
};

router.delete("/users/:id", verifyToken, verifyAdmin, deleteUser);

// Dashboard stats
router.get("/stats", verifyToken, verifyAdmin, getCourseStats);


// ================= FILE UPLOAD =================

router.post(
  "/upload/:courseId",
  verifyToken,
  verifyAdmin,
  upload.single("file"),
  async (req, res) => {
    try {

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const filePath = `http://localhost:5000/uploads/${req.file.filename}`;

      const updateField =
        req.file.mimetype.startsWith("video/")
          ? { videoUrl: filePath }
          : { notesUrl: filePath };

      const updatedCourse = await Course.findByIdAndUpdate(
        req.params.courseId,
        { $set: updateField },
        { new: true }
      );

      res.json({
        message: "✅ File uploaded successfully",
        fileType: req.file.mimetype,
        course: updatedCourse,
      });

    } catch (err) {
      console.error("Upload error:", err);

      res.status(500).json({
        message: "❌ Upload failed",
        error: err.message,
      });
    }
  }
);


// ================= QUIZ RESULTS =================

router.get(
  "/quiz-results",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    try {

      const results = await QuizResult.find()
        .populate("user", "name email")
        .populate("course", "title")
        .sort({ createdAt: -1 });

      res.json(results);

    } catch (err) {
      console.error("Quiz results fetch error:", err);

      res.status(500).json({
        message: "Failed to fetch results",
      });
    }
  }
);


// ================= ADMIN ANALYTICS (NEW) =================

router.get(
  "/analytics",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    try {

      // Total Employees
      const totalUsers = await User.countDocuments({
        role: "employee",
      });

      // Interview Avg
      const interviews = await InterviewResult.find();

      const interviewAvg = interviews.length
        ? Math.round(
            interviews.reduce((s, i) => s + i.score, 0) /
            interviews.length
          )
        : 0;

      // Aptitude Avg
      const aptitudes = await AptitudeResult.find();

      const aptitudeAvg = aptitudes.length
        ? Math.round(
            aptitudes.reduce((s, a) => s + a.score, 0) /
            aptitudes.length
          )
        : 0;

      // Course Progress Avg
      const enrollments = await Enrollment.find();

      const completed = enrollments.filter(
        (e) => e.completed
      ).length;

      const progressAvg = enrollments.length
        ? Math.round(
            (completed / enrollments.length) * 100
          )
        : 0;

      // Readiness Avg
      const readinessAvg = Math.round(
        interviewAvg * 0.4 +
        aptitudeAvg * 0.3 +
        progressAvg * 0.3
      );

      res.json({
        totalUsers,
        interviewAvg,
        aptitudeAvg,
        progressAvg,
        readinessAvg,
      });

    } catch (err) {
      console.error("Admin Analytics Error:", err);

      res.status(500).json({
        message: "Analytics failed",
      });
    }
  }
);


module.exports = router;