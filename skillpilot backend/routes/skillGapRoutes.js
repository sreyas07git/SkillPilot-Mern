const express = require("express");
const router = express.Router();

const JobSkill = require("../models/JobSkill");
const User = require("../models/User");
const Course = require("../models/Course");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/analyze/:jobTitle", authMiddleware, async (req, res) => {

  try {

    const jobTitle = req.params.jobTitle;

    // logged in user
    const userId = req.user.id;

    const job = await JobSkill.findOne({
      jobTitle: new RegExp(`^${jobTitle}$`, "i")
    });

    const user = await User.findById(userId);

    if (!job || !user) {
      return res.status(404).json({ message: "Data not found" });
    }

    const requiredSkills = job.skills;
    const employeeSkills = user.skills;

    const missingSkills = requiredSkills.filter(
      skill => !employeeSkills.includes(skill)
    );

    const recommendedCourses = await Course.find({
      skills: { $in: missingSkills }
    });

    res.json({
      requiredSkills,
      employeeSkills,
      missingSkills,
      recommendedCourses
    });

  } catch (error) {

    res.status(500).json({ message: "Skill gap analysis failed" });

  }

});

module.exports = router;