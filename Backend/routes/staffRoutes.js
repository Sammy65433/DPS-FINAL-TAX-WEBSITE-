import { Router } from "express";
import { requireStaff } from "../middleware/requireStaff.js";
import { staffLogin, staffLogout } from "../controllers/staffAuthController.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();

const staffLoginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many staff sign-in attempts. Please wait 15 minutes and try again.",
});

router.post("/login", staffLoginLimiter, staffLogin);
router.post("/logout", staffLogout);

export default router;
