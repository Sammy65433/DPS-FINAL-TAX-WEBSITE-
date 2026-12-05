import { Router } from "express";
import { submitContact } from "../controllers/contactController.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();

const contactLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: "Too many messages. Please try again later.",
});

router.post("/", contactLimiter, submitContact);

export default router;
