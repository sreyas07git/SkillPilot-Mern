const express = require("express");
const router = express.Router();

const {
  enrollInCourse,
  getEnrolledCourses,
  markCourseCompleted,
} = require("../controllers/enrollController");

const authMiddleware = require("../middleware/authMiddleware");


// Enroll
router.post("/enroll", authMiddleware, enrollInCourse);

// Get enrolled
router.get("/enrollments", authMiddleware, getEnrolledCourses);

// Complete
router.put("/complete", authMiddleware, markCourseCompleted);

router.post("/progress", authMiddleware, async (req, res) => {
  try {
    const { courseId, lessonIndex } = req.body;

    const enrollment = await Enrollment.findOne({
      user: req.user.id,
      course: courseId,
    });

    if (!enrollment) {
      return 
      res.status(404).json({ message: "Enrollment not found" });
    }

    if (!enrollment.completedLessons.includes(lessonIndex)) {
      enrollment.completedLessons.push(lessonIndex);
    }

    const totalLessons = enrollment.totalLessons || 2; 

    enrollment.progress= (enrollment.completedLessons.length / totalLessons) * 100;

    await enrollment.save();

    res.json({ progress: enrollment.progress });

  } catch (err) {
    res.status(500).json({ message: "Progress update failed" });
  }
});
module.exports = router;