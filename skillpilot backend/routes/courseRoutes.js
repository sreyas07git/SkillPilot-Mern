const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

// 📘 Get all courses

router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching courses" });
  }
});


// ➕ Add a new course (Admin only)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const { title, description, level } = req.body;
    const newCourse = new Course({
      title,
      description,
      level,
      createdBy: req.user.id,
    });

    await newCourse.save();
    res.status(201).json({ message: "Course added successfully", newCourse });
  } catch (err) {
    res.status(500).json({ message: "Error creating course" });
  }
});

// 📕 Get single course by ID (Employee learning page)
router.get("/:id", auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Error fetching course" });
  }
});

// ✏️ Edit course
router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const { title, description, level } = req.body;
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      { title, description, level },
      { new: true }
    );

    res.json({ message: "Course updated successfully", updatedCourse });
  } catch (err) {
    res.status(500).json({ message: "Error updating course" });
  }
});

// Add Lessons to a course
const addLesson = async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const { title, videoUrl, notesUrl } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    course.lessons.push({ title, videoUrl, notesUrl });
    await course.save();

    res.json({ message: "Lesson added successfully", course });
  } catch (err) {
    res.status(500).json({ message: "Error adding lesson" });
  }
};


router.put("/:id/add-lessons",auth,addLesson);



// ❌ Delete course
router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting course" });
  }
});
// ✅ COMPLETE COURSE + AUTO SKILLS
router.post("/complete/:courseId", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const courseId = req.params.courseId;

    const course = await Course.findById(courseId);
    const user = await User.findById(userId);

    if (!course || !user) {
      return res.status(404).json({ message: "Not found" });
    }

    // ✅ Save completed course
    if (!user.completedCourses.includes(courseId)) {
      user.completedCourses.push(courseId);
    }

    // ✅ Auto add skills
    course.skills.forEach((skill) => {
      if (!user.skills.includes(skill)) {
        user.skills.push(skill);
      }
    });

    await user.save();

    res.json({
      message: "Course completed + Skills updated",
      skills: user.skills,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
