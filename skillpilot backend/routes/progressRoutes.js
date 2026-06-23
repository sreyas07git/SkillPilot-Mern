const express = require("express");
const router = express.Router();
const Progress = require("../models/Progress");
const authMiddleware = require("../middleware/authMiddleware");

// 🚀 START COURSE
router.put("/start", authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID required" });
    }

    let progress = await Progress.findOne({
      user: req.user.id,
      course: courseId,
    });

    if (!progress) {
      progress = new Progress({
        user: req.user.id,
        course: courseId,
        status: "in_progress",
        progressPercent: 0,
        startedAt: new Date(),
      });
    } else {
      progress.status = "in_progress";
      progress.startedAt = new Date();
    }

    await progress.save();

    res.json({ message: "Course started", progress });

  } catch (err) {
    res.status(500).json({ message: "Start failed" });
  }
});


// ✅ UPDATE PROGRESS
router.put("/update", authMiddleware, async (req, res) => {
  try {
    const { courseId, completedLessons, totalLessons } = req.body;

    let progress = await Progress.findOne({
      user: req.user.id,
      course: courseId,
    });

    // 🔥 AUTO CREATE IF NOT EXISTS
    if (!progress) {
      progress = new Progress({
        user: req.user.id,
        course: courseId,
        status: "in_progress",
        progressPercent: 0,
        startedAt: new Date(),
      });
    }

    const percent = Math.round(
      (completedLessons / totalLessons) * 100
    );

    progress.progressPercent = percent;
    progress.status = percent === 100 ? "completed" : "in_progress";

    await progress.save();

    res.json({ progress });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
});


// 📘 GET PROGRESS FOR ONE COURSE  ✅ MUST COME FIRST
router.get("/:courseId", authMiddleware, async (req, res) => {
  const progress = await Progress.findOne({
    user: req.user.id,
    course: req.params.courseId,
  });

  if (!progress) return res.status(404).json({ message: "No progress" });

  res.json(progress);
});


// 📊 GET ALL PROGRESS
router.get("/", authMiddleware, async (req, res) => {
  const list = await Progress.find({ user: req.user.id });
  res.json(list);
});

// 🎓 CHECK CERTIFICATE ELIGIBILITY
router.get("/certificate/:courseId", authMiddleware, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.user.id,
      course: req.params.courseId,
    });

    if (!progress) {
      return res.status(404).json({
        message: "Course not started",
      });
    }

    if (progress.status !== "completed") {
      return res.status(403).json({
        message: "Course not completed yet",
      });
    }

    // ✅ Allow certificate
    res.json({
      message: "Certificate unlocked",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
});
module.exports = router;