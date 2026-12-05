import express from "express";
import { chatWithClient } from "../controllers/aiController.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

// Public endpoint - no auth required (for website visitors), but rate limited
// so the Groq key cannot be burned by scripted traffic.
const aiChatLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 30,
    message: "Too many assistant messages. Please try again later.",
});

router.post("/chat", aiChatLimiter, chatWithClient);

export default router;
