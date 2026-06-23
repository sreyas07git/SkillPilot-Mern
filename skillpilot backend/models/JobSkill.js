const mongoose = require("mongoose");

const jobSkillSchema = new mongoose.Schema({
    jobTitle: { type: String, 
        required: true,
        unique: true,
    },
    skills: [ String ],
});

module.exports = mongoose.model("JobSkill", jobSkillSchema);