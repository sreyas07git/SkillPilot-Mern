const express = require("express");
const router = express.Router();

const Notification = require("../models/Notification");
const auth = require("../middleware/authMiddleware");

/* ================= GET MY NOTIFICATIONS ================= */
router.get("/", auth, async (req, res) => {
  try {

    const notifications = await Notification.find({
      user: req.user.id,
    })
      .populate("fromUser", "name")
      .sort({ createdAt: -1 });

    res.json(notifications);

  } catch (err) {
    console.error("Fetch notifications error:", err);
    res.status(500).json({ message: "Failed to load notifications" });
  }
});

/* ================= MARK AS SEEN ================= */
router.put("/seen", auth, async (req, res) => {
  try {

    await Notification.updateMany(
      { user: req.user.id, seen: false },
      { $set: { seen: true } }
    );

    res.json({ message: "Marked as seen" });

  } catch (err) {
    console.error("Seen error:", err);
    res.status(500).json({ message: "Failed" });
  }
});

module.exports = router;