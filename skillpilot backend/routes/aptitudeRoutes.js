const express = require("express");
const router = express.Router();

const AptitudeQuestion = require("../models/AptitudeQuestion");
const AptitudeResult = require("../models/AptitudeResult");

const auth = require("../middleware/authMiddleware");

/* ================= ADD QUESTION (ADMIN) ================= */
router.post("/add", auth, async (req, res) => {
  try {

    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const {
      question,
      options,
      correctAnswer,
      category,
      difficulty,
    } = req.body;

    if (!question || !options || correctAnswer === undefined) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const newQ = new AptitudeQuestion({
      question,
      options,
      correctAnswer,
      category,
      difficulty,
    });

    await newQ.save();

    res.json({ message: "Question added successfully" });

  } catch (err) {
    console.error("Add Question Error:", err);
    res.status(500).json({ message: "Failed to add question" });
  }
});


/* ================= GET QUESTIONS ================= */
router.get("/", auth, async (req, res) => {
  try {

    const { difficulty, category } = req.query;

    let filter = {};

    if (difficulty) filter.difficulty = difficulty;
    if (category) filter.category = category;

    const questions = await AptitudeQuestion
      .find(filter)
      .select("-correctAnswer"); // hide answer

    res.json(questions);

  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ message: "Failed to load" });
  }
});


// ================= SUBMIT TEST =================
router.post("/submit", auth, async (req, res) => {
  try {
    const { answers } = req.body;

    const questions = await AptitudeQuestion.find();

    let correct = 0;

    let categoryStats = {
      quantitative: { total: 0, correct: 0 },
      logical: { total: 0, correct: 0 },
      verbal: { total: 0, correct: 0 },
    };

    questions.forEach((q, i) => {
      const cat = q.category;

      categoryStats[cat].total++;

      if (q.correctAnswer === answers[i]) {
        correct++;
        categoryStats[cat].correct++;
      }
    });

    const total = questions.length;

    const score = Math.round((correct / total) * 100);

    // Generate feedback
    let feedback = [];

    Object.keys(categoryStats).forEach((cat) => {
      const stat = categoryStats[cat];

      if (stat.total === 0) return;

      const percent = Math.round(
        (stat.correct / stat.total) * 100
      );

      if (percent < 40) {
        feedback.push(`❌ Weak in ${cat}`);
      } else if (percent < 70) {
        feedback.push(`⚠️ Average in ${cat}`);
      } else {
        feedback.push(`✅ Strong in ${cat}`);
      }
    });

    const result = new AptitudeResult({
      user: req.user.id,
      total,
      correct,
      score,
      feedback, // ✅ new field
    });

    await result.save();

    res.json({
      message: "Test submitted",
      result,
    });

  } catch (err) {
    console.error("Submit Error:", err);
    res.status(500).json({ message: "Submit failed" });
  }
});

/* ================= MY RESULTS ================= */
router.get("/my-results", auth, async (req, res) => {
  try {

    const results = await AptitudeResult
      .find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.json(results);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


/* ================= LAST RESULT ================= */
router.get("/my-last", auth, async (req, res) => {
  try {

    const last = await AptitudeResult
      .findOne({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.json(last);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

module.exports = router;