const express = require("express");
const router = express.Router();

const Feedback = require("../models/Feedback");
const authMiddleware = require("../middleware/authMiddleware");


// ✅ Submit Feedback
router.post("/", authMiddleware, async (req, res) => {
  try {

    const { courseId, rating, comment } = req.body;

    if (!courseId || !rating) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Prevent duplicate feedback
    const exists = await Feedback.findOne({
      user: req.user.id,
      course: courseId,
    });

    if (exists) {
      exists.rating = rating;
      exists.comment = comment;
      await exists.save();
      return res.json({ message: "Feedback updated"
      });
    }

    const feedback = new Feedback({
      user: req.user.id,
      course: courseId,
      rating,
      comment,
    });

    await feedback.save();

    res.json({ message: "Feedback submitted" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


// ✅ Get Feedback for Course
router.get("/:courseId", async (req, res) => {
  try {

    const list = await Feedback.find({
      course: req.params.courseId,
    }).populate("user", "name");

    res.json(list);

  } catch {
    res.status(500).json({ message: "Failed" });
  }
});
// ✅ Admin: Get All Feedback
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const list = await Feedback.find()
      .populate("user", "name email")
      .populate("course", "title");

    res.json(list);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load feedback" });
  }
});
module.exports = router;