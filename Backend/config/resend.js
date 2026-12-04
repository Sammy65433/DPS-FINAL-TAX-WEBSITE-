import { Resend } from "resend";
import { env } from "./env.js";

// Keep booking available when email is not configured (local development and
// integration tests). Production still constructs the real Resend client.
export const resend = env.RESEND_API_KEY
    ? new Resend(env.RESEND_API_KEY)
    : null;
