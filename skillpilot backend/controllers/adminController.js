const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Progress = require("../models/Progress");
const InterviewResult = require("../models/InterviewResult");
const AptitudeResult = require("../models/AptitudeResult");

// ✅ Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
};

// ✅ Get stats
exports.getCourseStats = async (req, res) => {
  try {

    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments();

    const interviewResults = await InterviewResult.find();
    const aptitudeResults = await AptitudeResult.find();
    const enrollments = await Enrollment.find();

    // ================= AVERAGE INTERVIEW =================
    const avgInterview = interviewResults.length
      ? Math.round(
          interviewResults.reduce((sum, r) => sum + r.score, 0) /
          interviewResults.length
        )
      : 0;

    // ================= AVERAGE APTITUDE =================
    const avgAptitude = aptitudeResults.length
      ? Math.round(
          aptitudeResults.reduce((sum, r) => sum + r.score, 0) /
          aptitudeResults.length
        )
      : 0;

    // ================= AVERAGE PROGRESS =================
    const completedCount = await Progress.countDocuments({ status: "completed" });

    const avgProgress = totalEnrollments
      ? Math.round((completedCount / totalEnrollments) * 100)
      : 0;

    // ================= READINESS =================
    const avgReadiness = Math.round(
      avgInterview * 0.4 +
      avgAptitude * 0.3 +
      avgProgress * 0.3
    );

    res.json({
      totalUsers,
      totalCourses,
      totalEnrollments,
      activeUsers: totalUsers, // simple for now
      completedCount,
      avgInterview,
      avgAptitude,
      avgProgress,
      avgReadiness,
    });

  } catch (err) {
    console.error("Admin Stats Error:", err);
    res.status(500).json({
      message: "Error fetching stats",
      error: err.message,
    });
  }
};

// ✅ Get all enrollments (needed for admin dashboard)
exports.getAllEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate("user", "name email")
      .populate("course", "title description level");
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: "Error fetching enrollments", error: err.message });
  }
};

// DELETE USER (Admin only)
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    await User.findByIdAndDelete(userId);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user", error: err.message });
  }
};
