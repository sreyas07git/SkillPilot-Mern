const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

// ✅ Serve uploaded files publicly (important for notes/videos)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

// ✅ Routes
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const progressRoutes = require("./routes/progressRoutes");
const adminRoutes = require("./routes/adminRoutes");
const enrollRoutes = require("./routes/enrollRoutes");
const quizRoutes = require("./routes/quizRoutes");
const jobSkillRoutes = require("./routes/jobSkillRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const aptitudeRoutes = require("./routes/aptitudeRoutes");
const skillGapRoutes = require("./routes/skillGapRoutes");
const supportRoutes = require("./routes/supportRoutes"); // ✅ Support routes

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/progress", progressRoutes);   // ✅ IMPORTANT — must exist
app.use("/api/feedback", require("./routes/feedbackRoutes")); // ✅ Feedback routes
app.use("/api/admin", adminRoutes);
app.use("/api", enrollRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/job-skills", jobSkillRoutes);
app.use("/api/users", require("./routes/userRoutes")); // ✅ User routes for fetching skills, etc.
app.use("/api/interview", interviewRoutes);
app.use("/api/aptitude", aptitudeRoutes);
app.use("/api/community", require("./routes/communityRoutes")); 
app.use("/api/notifications", require("./routes/notificationRoutes")); // ✅ Notifications routes
app.use("/api/skill-gap", skillGapRoutes);
app.use("/api/support", supportRoutes); // ✅ Support routes

// ✅ Root route
app.get("/", (req, res) => {
  res.send("BrainBoost API running ✅");
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
