const express = require("express");
const router = express.Router();

const User = require("../models/User");
const InterviewResult = require("../models/InterviewResult");
const AptitudeResult = require("../models/AptitudeResult");
const Enrollment = require("../models/Enrollment");

const auth = require("../middleware/authMiddleware");

/* ===================================================== */
/* ================= GET CURRENT USER ================== */
/* ===================================================== */
router.get("/me", auth, async (req, res) => {
  try {

    const user = await User
      .findById(req.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
});


/* ===================================================== */
/* ================= GET MY PROFILE ==================== */
/* ===================================================== */
router.get("/me/profile", auth, async (req, res) => {
  try {

    const user = await User
      .findById(req.user.id)
      .select("name email skills");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Interview Average
    const interviews = await InterviewResult.find({
      user: req.user.id,
    });

    const interviewAvg = interviews.length
      ? Math.round(
          interviews.reduce((sum, i) => sum + i.score, 0) /
          interviews.length
        )
      : 0;

    // Aptitude Average
    const aptitudes = await AptitudeResult.find({
      user: req.user.id,
    });

    const aptitudeAvg = aptitudes.length
      ? Math.round(
          aptitudes.reduce((sum, a) => sum + a.score, 0) /
          aptitudes.length
        )
      : 0;

    // Course Progress
    const enrollments = await Enrollment.find({
      user: req.user.id,
    });

    const completed = enrollments.filter(
      (e) => e.completed
    ).length;

    const progress = enrollments.length
      ? Math.round(
          (completed / enrollments.length) * 100
        )
      : 0;

    // Readiness Formula
    const readiness = Math.min(
      Math.round(
        interviewAvg * 0.4 +
        aptitudeAvg * 0.3 +
        progress * 0.3
      ),
      100
    );

    res.json({
      name: user.name,
      email: user.email,
      skills: user.skills || [],
      interviewAvg,
      aptitudeAvg,
      progress,
      readiness,
    });

  } catch (err) {
    console.error("Profile Error:", err);
    res.status(500).json({
      message: "Profile load failed",
    });
  }
});


/* ===================================================== */
/* ================= UPDATE PROFILE ==================== */
/* ===================================================== */
router.put("/me/profile", auth, async (req, res) => {
  try {

    const { name, skills } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name) user.name = name;
    if (skills) user.skills = skills;

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Update failed",
    });
  }
});


/* ===================================================== */
/* ================= CAREER RECOMMENDATION ============= */
/* ===================================================== */
router.get("/me/recommendation", auth, async (req, res) => {
  try {

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const interviews = await InterviewResult.find({
      user: req.user.id,
    });

    const aptitudes = await AptitudeResult.find({
      user: req.user.id,
    });

    const enrollments = await Enrollment.find({
      user: req.user.id,
    });

    const interviewAvg = interviews.length
      ? Math.round(
          interviews.reduce((s, i) => s + i.score, 0) /
          interviews.length
        )
      : 0;

    const aptitudeAvg = aptitudes.length
      ? Math.round(
          aptitudes.reduce((s, a) => s + a.score, 0) /
          aptitudes.length
        )
      : 0;

    const completed = enrollments.filter(
      (e) => e.completed
    ).length;

    const progress = enrollments.length
      ? Math.round(
          (completed / enrollments.length) * 100
        )
      : 0;

    const skills = user.skills || [];

    let recommendation = "General IT Professional";

    if (
      skills.includes("React") &&
      skills.includes("JavaScript") &&
      aptitudeAvg >= 50
    ) {
      recommendation = "Frontend Developer";
    }
    else if (
      skills.includes("Node.js") ||
      skills.includes("MongoDB")
    ) {
      recommendation = "Backend Developer";
    }
    else if (
      skills.includes("Networking") ||
      skills.includes("TCP/IP")
    ) {
      recommendation = "Network Engineer";
    }
    else if (
      skills.includes("Python") ||
      skills.includes("Data Science")
    ) {
      recommendation = "Data Analyst";
    }
    else if (
      skills.includes("React") &&
      skills.includes("Node.js")
    ) {
      recommendation = "Full Stack Developer";
    }

    res.json({
      recommendation,
      interviewAvg,
      aptitudeAvg,
      progress,
    });

  } catch (err) {
    console.error("Recommendation Error:", err);
    res.status(500).json({
      message: "Recommendation failed",
    });
  }
});


/* ===================================================== */
/* ================= UPDATE ONLINE STATUS ============== */
/* ===================================================== */
router.put("/me/active", auth, async (req, res) => {
  try {

    await User.findByIdAndUpdate(
      req.user.id,
      { lastActive: new Date() }
    );

    res.json({
      message: "Status updated",
    });

  } catch (err) {
    res.status(500).json({
      message: "Status update failed",
    });
  }
});


/* ===================================================== */
/* ================= GET ONLINE USERS ================== */
/* ===================================================== */
router.get("/online", auth, async (req, res) => {
  try {

    const twoMinutesAgo = new Date(
      Date.now() - 2 * 60 * 1000
    );

    const onlineUsers = await User.find({
      lastActive: { $gte: twoMinutesAgo }
    }).select("name email role lastActive");

    res.json(onlineUsers);

  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch online users",
    });
  }
});


module.exports = router;