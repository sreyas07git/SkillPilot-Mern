const express = require("express");
const router = express.Router();

const Room = require("../models/Room");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");

const auth = require("../middleware/authMiddleware");

/* ===================================================== */
/* ================= ROOM ROUTES ======================= */
/* ===================================================== */

// CREATE ROOM (ADMIN)
router.post("/rooms", auth, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can create rooms",
      });
    }

    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Room name required",
      });
    }

    const exists = await Room.findOne({ name });

    if (exists) {
      return res.status(400).json({
        message: "Room already exists",
      });
    }

    const room = new Room({
      name,
      description,
      createdBy: req.user.id,
      members: [req.user.id],
    });

    await room.save();

    res.json({
      message: "Room created",
      room,
    });

  } catch (err) {
    console.error("Create room error:", err);
    res.status(500).json({ message: "Failed" });
  }
});


// GET ALL ROOMS (WITH MEMBER COUNT)
router.get("/rooms", auth, async (req, res) => {
  try {

    const rooms = await Room.find()
      .populate("members", "name role")
      .sort({ createdAt: -1 });

    const updatedRooms = rooms.map(room => ({
      ...room.toObject(),
      membersCount: room.members.length,
    }));

    res.json(updatedRooms);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


/* ===================================================== */
/* ================= JOIN ROOM ========================= */
/* ===================================================== */

router.put("/rooms/:roomId/join", auth, async (req, res) => {
  try {

    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    if (!room.members.includes(req.user.id)) {
      room.members.push(req.user.id);
      await room.save();
    }

    res.json({
      message: "Joined room",
    });

  } catch (err) {
    console.error("Join room error:", err);
    res.status(500).json({
      message: "Join failed",
    });
  }
});


/* ===================================================== */
/* ================= LEAVE ROOM ======================== */
/* ===================================================== */

router.put("/rooms/:roomId/leave", auth, async (req, res) => {
  try {

    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    room.members = room.members.filter(
      member => member.toString() !== req.user.id
    );

    await room.save();

    res.json({
      message: "Left room",
    });

  } catch (err) {
    console.error("Leave room error:", err);
    res.status(500).json({
      message: "Leave failed",
    });
  }
});


/* ===================================================== */
/* ================= GET ROOM MEMBERS ================== */
/* ===================================================== */

router.get("/rooms/:roomId/members", auth, async (req, res) => {
  try {

    const room = await Room.findById(req.params.roomId)
      .populate("members", "name role email");

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    res.json(room.members);

  } catch (err) {
    console.error("Fetch members error:", err);
    res.status(500).json({
      message: "Failed to load members",
    });
  }
});


/* ===================================================== */
/* ================= POST ROUTES ======================= */
/* ===================================================== */

// CREATE POST
router.post("/posts", auth, async (req, res) => {
  try {

    const { roomId, content } = req.body;

    if (!roomId || !content) {
      return res.status(400).json({
        message: "Missing fields",
      });
    }

    const post = new Post({
      room: roomId,
      user: req.user.id,
      content,
      isAdmin: req.user.role === "admin",
    });

    await post.save();

    res.json({
      message: "Post created",
      post,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


// GET POSTS BY ROOM
router.get("/posts/:roomId", auth, async (req, res) => {
  try {

    const posts = await Post.find({
      room: req.params.roomId,
    })
      .populate("user", "name role")
      .sort({ pinned: -1, createdAt: 1 });

    const updatedPosts = await Promise.all(
      posts.map(async (post) => {

        const count = await Comment.countDocuments({
          post: post._id,
        });

        return {
          ...post.toObject(),
          commentsCount: count,
        };

      })
    );

    res.json(updatedPosts);

  } catch (err) {
    console.error("Fetch posts error:", err);
    res.status(500).json({
      message: "Failed to load posts",
    });
  }
});


// DELETE POST
router.delete("/posts/:id", auth, async (req, res) => {
  try {

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (
      post.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not allowed",
      });
    }

    await post.deleteOne();

    res.json({
      message: "Post deleted",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


// LIKE POST
router.put("/posts/:postId/like", auth, async (req, res) => {
  try {

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const userId = req.user.id;

    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        id => id.toString() !== userId
      );
    } else {
      post.likes.push(userId);

      if (post.user.toString() !== userId) {
        await Notification.create({
          user: post.user,
          fromUser: userId,
          type: "like",
          post: post._id,
          message: "liked your post",
        });
      }
    }

    await post.save();

    res.json({
      message: alreadyLiked ? "Unliked" : "Liked",
      likesCount: post.likes.length,
    });

  } catch (err) {
    console.error("Like error:", err);
    res.status(500).json({ message: "Like failed" });
  }
});


// PIN POST
router.put("/posts/:id/pin", auth, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin only",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    post.pinned = !post.pinned;

    await post.save();

    res.json({
      message: "Pin updated",
      pinned: post.pinned,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});


/* ===================================================== */
/* ================= COMMENT ROUTES ==================== */
/* ===================================================== */

// ADD COMMENT
router.post("/comments", auth, async (req, res) => {
  try {

    const { postId, text } = req.body;

    if (!postId || !text) {
      return res.status(400).json({
        message: "Post and text required",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const comment = new Comment({
      post: postId,
      user: req.user.id,
      text,
    });

    await comment.save();

    if (post.user.toString() !== req.user.id) {
      await Notification.create({
        user: post.user,
        fromUser: req.user.id,
        type: "comment",
        post: post._id,
        message: "commented on your post",
      });
    }

    res.json({
      message: "Comment added",
      comment,
    });

  } catch (err) {
    console.error("Add comment error:", err);
    res.status(500).json({
      message: "Failed to add comment",
    });
  }
});


/* ===== ADD REPLY ===== */

router.post("/comments/reply", auth, async (req, res) => {
  try {

    const { postId, parentCommentId, text } = req.body;

    if (!postId || !parentCommentId || !text) {
      return res.status(400).json({
        message: "Missing fields",
      });
    }

    const reply = new Comment({
      post: postId,
      user: req.user.id,
      text,
      parentComment: parentCommentId,
    });

    await reply.save();

    res.json({
      message: "Reply added",
      reply,
    });

  } catch (err) {
    console.error("Reply error:", err);
    res.status(500).json({
      message: "Reply failed",
    });
  }
});


// GET COMMENTS
router.get("/comments/:postId", auth, async (req, res) => {
  try {

    const comments = await Comment.find({
      post: req.params.postId,
    })
      .populate("user", "name role")
      .sort({ createdAt: 1 });

    res.json(comments);

  } catch (err) {
    console.error("Fetch comments error:", err);
    res.status(500).json({
      message: "Failed to load comments",
    });
  }
});


// DELETE COMMENT
router.delete("/comments/:id", auth, async (req, res) => {
  try {

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    if (
      comment.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not allowed",
      });
    }

    await comment.deleteOne();

    res.json({
      message: "Comment deleted",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

module.exports = router;