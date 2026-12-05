import express from "express";

import { requireStaff } from "../middleware/requireStaff.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
  archiveAppointment,
  cancelAppointment,
  clearAppointmentMessage,
  createAppointment,
  createBlockedAppointment,
  createStaffAppointment,
  deleteAppointment,
  getAppointment,
  getAppointments,
  getAvailability,
  getStaffAvailability,
  updateAppointment,
} from "../controllers/appointmentController.js";

import {
  getManagedAppointment,
  getManagedAvailability,
  rescheduleManagedAppointment,
  cancelManagedAppointment,
} from "../controllers/manageAppointmentController.js";


const router = express.Router();

const publicBookingLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: "Too many booking attempts. Please try again later.",
});

// Staff appointment list
router.get("/", requireStaff, getAppointments);

// Public booking
router.get("/availability", getAvailability);
router.post("/", publicBookingLimiter, createAppointment);

router.get("/manage", getManagedAppointment);
router.get("/manage/availability", getManagedAvailability);
router.patch("/manage/reschedule", rescheduleManagedAppointment);
router.patch("/manage/cancel", cancelManagedAppointment);

router.get("/staff/availability", requireStaff, getStaffAvailability);
router.post("/staff", requireStaff, createStaffAppointment);
router.post("/block", requireStaff, createBlockedAppointment);

// Staff-only changes
router.patch("/:id/cancel", requireStaff, cancelAppointment);
router.patch("/:id/archive", requireStaff, archiveAppointment);
router.patch("/:id", requireStaff, updateAppointment);
router.patch("/:id/clear-message", requireStaff, clearAppointmentMessage);
router.delete("/:id", requireStaff, deleteAppointment);
router.get("/:id", requireStaff, getAppointment);

export default router;
