import express from "express";
import { requireStaff } from "../middleware/requireStaff.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
    archiveRealtyAppointment,
    cancelRealtyAppointment,
    cancelRealtyAppointmentFromEmail,
    confirmRealtyAppointment,
    confirmRealtyAppointmentFromEmail,
    createRealtyAppointment,
    createStaffRealtyAppointment,
    deleteRealtyAppointment,
    getRealtyAppointment,
    getRealtyAppointments,
    updateRealtyAppointment,
} from "../controllers/realtyAppointmentController.js";

const router = express.Router();

const publicRealtyLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: "Too many booking attempts. Please try again later.",
});

router.post("/", publicRealtyLimiter, createRealtyAppointment);
router.post("/staff", requireStaff, createStaffRealtyAppointment);
router.get("/:id/confirm", confirmRealtyAppointmentFromEmail);
router.get("/:id/cancel-from-email", cancelRealtyAppointmentFromEmail);

router.get("/", requireStaff, getRealtyAppointments);
router.get("/:id", requireStaff, getRealtyAppointment);
router.patch("/:id", requireStaff, updateRealtyAppointment);
router.patch("/:id/confirm", requireStaff, confirmRealtyAppointment);
router.patch("/:id/cancel", requireStaff, cancelRealtyAppointment);
router.patch("/:id/archive", requireStaff, archiveRealtyAppointment);
router.delete("/:id", requireStaff, deleteRealtyAppointment);

export default router;
