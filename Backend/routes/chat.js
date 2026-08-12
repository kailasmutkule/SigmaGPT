import express from "express";
import Thread from "../models/Thread.js";
import getGeminiAPIResponse from "../utils/gemini.js";
import authMiddleware from "../middleware/auth.js";
import optionalAuth from "../middleware/optionalAuth.js";

const router = express.Router();

// ----------------------------------------------------
// TEST ROUTE
// ----------------------------------------------------

router.post("/test", authMiddleware, async (req, res) => {
  try {
    const thread = new Thread({
      threadId: "abc",
      title: "Testing New Thread2",
      userId: req.user.userId,
    });

    const response = await thread.save();

    res.send(response);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: "Failed to save in DB",
    });
  }
});

// ----------------------------------------------------
// GET ALL THREADS OF LOGGED-IN USER
// ----------------------------------------------------

router.get("/thread", authMiddleware, async (req, res) => {
  try {
    const threads = await Thread.find({
      userId: req.user.userId,
    }).sort({
      updatedAt: -1,
    });

    res.json(threads);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: "Failed to fetch threads",
    });
  }
});

// ----------------------------------------------------
// GET ONE THREAD
// ----------------------------------------------------

router.get("/thread/:threadId", authMiddleware, async (req, res) => {
  const { threadId } = req.params;

  try {
    const thread = await Thread.findOne({
      threadId,
      userId: req.user.userId,
    });

    if (!thread) {
      return res.status(404).json({
        error: "Thread not found",
      });
    }

    res.json(thread.messages);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: "Failed to fetch chat",
    });
  }
});

// ----------------------------------------------------
// DELETE THREAD
// ----------------------------------------------------

router.delete("/thread/:threadId", authMiddleware, async (req, res) => {
  const { threadId } = req.params;

  try {
    const deletedThread = await Thread.findOneAndDelete({
      threadId,
      userId: req.user.userId,
    });

    if (!deletedThread) {
      return res.status(404).json({
        error: "Thread not found",
      });
    }

    res.status(200).json({
      success: "Thread deleted successfully",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: "Failed to delete thread",
    });
  }
});

// ----------------------------------------------------
// CHAT
// ----------------------------------------------------
// Logged-in users: chat is saved to MongoDB.
// Guests: Gemini response is returned, but nothing is stored in MongoDB.
router.post("/chat", optionalAuth, async (req, res) => {
  const { threadId, message } = req.body;

  if (!threadId || !message?.trim()) {
    return res.status(400).json({
      error: "missing required fields",
    });
  }

  try {
    const cleanMessage = message.trim();
    const assistantReply = await getGeminiAPIResponse(cleanMessage);

    // Guest mode: do not touch MongoDB.
    if (!req.user?.userId) {
      return res.json({
        reply: assistantReply,
        guest: true,
      });
    }

    let thread = await Thread.findOne({
      threadId,
      userId: req.user.userId,
    });

    if (!thread) {
      thread = new Thread({
        threadId,
        userId: req.user.userId,
        title: cleanMessage.slice(0, 60),
        messages: [
          {
            role: "user",
            content: cleanMessage,
          },
          {
            role: "assistant",
            content: assistantReply,
          },
        ],
      });
    } else {
      thread.messages.push({
        role: "user",
        content: cleanMessage,
      });

      thread.messages.push({
        role: "assistant",
        content: assistantReply,
      });

      thread.updatedAt = new Date();
    }

    await thread.save();

    return res.json({
      reply: assistantReply,
      guest: false,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      error: err?.message || "something went wrong",
    });
  }
});

export default router;
