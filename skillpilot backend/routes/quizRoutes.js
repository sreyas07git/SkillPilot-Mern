const express = require("express");
const router = express.Router();
const Quiz = require("../models/Quiz");
const Progress = require("../models/Progress");
const QuizResult = require("../models/quizResult");
const auth = require("../middleware/authMiddleware");

const COOLDOWN_HOURS = 24;


/* ================= CREATE/UPDATE QUIZ (ADMIN ONLY) ================= */
router.post("/create", auth, async (req, res) => {
  try {
    const { courseId, passPercentage, maxAttempts, questions } = req.body;

    const existingQuiz = await Quiz.findOne({
      course: courseId
    });

    if (existingQuiz) {
      return res.status(400).json({
        message: "Quiz for this course already exists"
      });
    }
    const quiz = new Quiz({
      course: courseId,
      passPercentage,
      maxAttempts,
      questions,
    });
    await quiz.save();

    res.json({ message: "Quiz created successfully" });
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET QUIZ ================= */

router.get("/:courseId", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ course: req.params.courseId });
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    const progress = await Progress.findOne({
      user: req.user.id,
      course: req.params.courseId,
    });

    if (!progress)
      return res.status(400).json({ message: "Course not started" });

    if (progress.lockedUntil && progress.lockedUntil > new Date()) {
      return res.json({
        locked: true,
        lockedUntil: progress.lockedUntil,
      });
    }

    res.json({
      questions: quiz.questions,
      passPercentage: quiz.passPercentage,
      maxAttempts: quiz.maxAttempts,
      attemptsLeft: progress.attemptsLeft,
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= SUBMIT ================= */

router.post("/submit", auth, async (req, res) => {
  try {
    const { courseId, answers } = req.body;

    const quiz = await Quiz.findOne({ course: courseId });
    const progress = await Progress.findOne({
      user: req.user.id,
      course: courseId,
    });

    if (!quiz || !progress)
      return res.status(400).json({ message: "Invalid data" });

    if (progress.lockedUntil && progress.lockedUntil > new Date()) {
      return res.status(403).json({
        locked: true,
        lockedUntil: progress.lockedUntil,
      });
    }

    if (progress.attemptsLeft <= 0) {
      return res.status(403).json({ message: "No attempts remaining" });
    }

    let score = 0;

    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) score++;
    });

    const total = quiz.questions.length;
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= quiz.passPercentage;

    progress.attemptsLeft -= 1;

    const attemptNumber =
      quiz.maxAttempts - progress.attemptsLeft;

    await QuizResult.create({
      user: req.user.id,
      course: courseId,
      score,
      total,
      percentage,
      passed,
      attemptNumber,
    });

    if (passed) {
      progress.status = "completed";
      progress.progressPercent = 100;
      progress.completedAt = new Date();

      progress.quizPassed = true;
    }

    if (!passed && progress.attemptsLeft <= 0) {
      const lock = new Date();
      lock.setHours(lock.getHours() + COOLDOWN_HOURS);
      progress.lockedUntil = lock;
    }

    await progress.save();

    res.json({
      score,
      total,
      percentage,
      passed,
      attemptsLeft: progress.attemptsLeft,
      lockedUntil: progress.lockedUntil,
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;