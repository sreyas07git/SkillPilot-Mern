const express = require("express");
const router = express.Router();

const InterviewQuestion = require("../models/InterviewQuestion");
const InterviewResult = require("../models/InterviewResult");
const auth = require("../middleware/authMiddleware");


/* =====================================================
   ✅ ADD QUESTION (ADMIN ONLY)
===================================================== */
router.post("/add", auth, async (req, res) => {
  try {

    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { question, type, role, experience } = req.body;

if (!question || !type || !role || !experience) {
  return res.status(400).json({ message: "Missing fields" });
}

const q = new InterviewQuestion({
  question: question.trim(),
  type,
  role,
  experience,
});

    await q.save();

    res.json({ message: "Question added successfully" });

  } catch (err) {
    console.error("Add Question Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =====================================================
   ✅ GET QUESTIONS (FILTER BY LEVEL)
===================================================== */
router.get("/", async (req, res) => {
  try {

    const { type, role, experience } = req.query;

const filter = {};

if (type) filter.type = type;
if (role) filter.role = role;
if (experience) filter.experience = experience;

const list = await InterviewQuestion.find(filter)
  .sort({ createdAt: 1 })
  .limit(8);

res.json(list);

    res.json(list);

  } catch (err) {
    console.error("Get Questions Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =====================================================
   ✅ DELETE QUESTION (ADMIN)
===================================================== */
router.delete("/:id", auth, async (req, res) => {
  try {

    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const deleted = await InterviewQuestion.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json({ message: "Question deleted" });

  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =====================================================
   ✅ SAVE INTERVIEW RESULT
===================================================== */
router.post("/save", auth, async (req, res) => {
  try {

    const {
  type,
  role,
  experience,
  totalQuestions,
  answered,
  skipped,
  score,
} = req.body;

    // Validation
    if (
  !type ||
  !role ||
  !experience ||
  totalQuestions == null ||
  answered == null ||
  skipped == null ||
  score == null
) {
  return res.status(400).json({ message: "Invalid data" });
}
    

    /* ❗ Prevent spamming (1 result per 10 min) */
    const last = await InterviewResult.findOne({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    if (last) {
      const diff =
        (Date.now() - new Date(last.createdAt)) / 1000 / 60;

      if (diff < 10) {
        return res.status(429).json({
          message: "Please wait before submitting again",
        });
      }
    }


    /* ================= AI FEEDBACK ================= */

    let status = "Needs Improvement";
    let strengths = "";
    let weaknesses = "";
    let suggestion = "";

    if (score >= 85) {

      status = "Excellent";

      strengths =
        "Strong technical knowledge, confidence, and clear communication.";

      weaknesses =
        "Minor improvements in advanced problem-solving.";

      suggestion =
        "Practice leadership scenarios and system design questions.";
    }

    else if (score >= 65) {

      status = "Good";

      strengths =
        "Good understanding of fundamentals and decent communication.";

      weaknesses =
        "Needs better structuring of answers.";

      suggestion =
        "Practice STAR method and mock interviews weekly.";
    }

    else if (score >= 40) {

      status = "Average";

      strengths =
        "Shows basic technical awareness.";

      weaknesses =
        "Low confidence and unclear explanations.";

      suggestion =
        "Revise concepts and practice speaking daily.";
    }

    else {

      status = "Needs Improvement";

      strengths =
        "Willingness to participate.";

      weaknesses =
        "Poor technical clarity and low confidence.";

      suggestion =
        "Revise fundamentals and take beginner mock interviews.";
    }


    /* ================= SAVE ================= */

   const result = new InterviewResult({
  user: req.user.id,
  type,
  role,
  experience,
  totalQuestions,
  answered,
  skipped,
  score,
  status,
  strengths,
  weaknesses,
  suggestion,
});
    await result.save();

    res.json({
      message: "Interview result saved",
      result,
    });

  } catch (err) {
    console.error("Save Result Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =====================================================
   ✅ GET ALL MY RESULTS
===================================================== */
router.get("/my-results", auth, async (req, res) => {
  try {

    const results = await InterviewResult.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 });

    res.json(results);

  } catch (err) {
    console.error("Get Results Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =====================================================
   ✅ GET LAST RESULT
===================================================== */
router.get("/my-last", auth, async (req, res) => {
  try {

    const last = await InterviewResult.findOne({
      user: req.user.id,
    })
      .sort({ createdAt: -1 });

    if (!last) {
      return res.json(null);
    }

    res.json(last);

  } catch (err) {
    console.error("Get Last Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;