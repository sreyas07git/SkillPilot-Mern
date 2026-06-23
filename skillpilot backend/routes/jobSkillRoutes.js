const express = require("express");
const router = express.Router();
const JobSkill = require("../models/JobSkill");
const authMiddleware = require("../middleware/authMiddleware");

// Get skills by job title
router.get("/:jobTitle", authMiddleware, async (req, res) => {
    try {
        const job = await JobSkill.findOne({ jobTitle: new RegExp(`^${req.params.jobTitle}$`, "i"),
    });

    if (!job) {
        return
    res.status(404).json({ message: "Job Role not found" });
    }

    res.json(job);
    } catch (err) {
    res.status(500).json({ message: "Server Error" });
    }
});
module.exports = router;