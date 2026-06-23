const Course = require("../models/Course");

// CREATE COURSE (Admin only)
exports.createCourse = async (req, res) => {
  try {
    const { title, description, level } = req.body;
    const course = new Course({
      title,
      description,
      level,
      createdBy: req.user.id
    });
    await course.save();
    res.status(201).json({ message: "Course created ✅", course });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addLesson = async (req, res) => 
  {
    try {
    const {title, vedioUrl, notesUrl} = req.body;
    const course = await Course.findById(req.params.id);

    course.lessons.push({
      title,
      vedioUrl,
      notesUrl
    });
    await course.save();
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  };