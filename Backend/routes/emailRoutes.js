import express from "express";
import {
    parseClientEmails,
    sendClientBulkEmail,
} from "../controllers/emailController.js";
import { requireStaff } from "../middleware/requireStaff.js";

const router = express.Router();

// Staff-only: bulk email sends real mail through Resend and the spreadsheet
// parse returns the full client email list. Neither may be public.
router.post("/send-client-bulk-email", requireStaff, sendClientBulkEmail);
router.get("/parse-client-emails", requireStaff, parseClientEmails);

export default router;
