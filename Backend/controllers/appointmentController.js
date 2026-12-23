import crypto from "node:crypto";
import { getDatabase } from "../config/mongo.js";
import {
  archiveAppointmentService,
  cancelAppointmentService,
  createAppointmentService,
  deleteAppointmentService,
  findConflictingAppointmentService,
  findExistingAppointmentSlotService,
  getAppointmentByIdService,
  getAppointmentsService,
  updateAppointmentService,
} from "../services/appointmentService.js";
import { getBookingAvailability } from "../services/availabilityService.js";
import { unwrapMongoResult } from "../utils/mongoResult.js";
import {
  sendAppointmentCancellationEmail,
  sendAppointmentUpdateEmail,
  sendTaxAppointmentRequestEmail,
  sendTaxOfficeNotificationEmail,
} from "../services/emailService.js";
import {
  availableTimesFor,
  filterPublicBlackoutTimes,
  formatTime,
  getPublicDuration,
  getStaffTimeRange,
  getTimeRange,
  IN_PERSON_ONLY_PUBLIC_PREPARERS,
  meetsPublicBookingNotice,
  overlaps,
  REALTY_PREPARER,
  STAFF_DURATIONS,
  toMinutes,
  validVisitFormat,
  VISIT_FORMATS,
} from "../utils/bookingRules.js";

function safeAppointment(appointment) {
  const {
    manage_token_hash: _hash,
    manage_token_expires_at: _expires,
    ...safe
  } = appointment;
  return safe;
}

export async function getAvailability(req, res) {
  const { date, preparer } = req.query;
  const duration = getPublicDuration(req.query.duration_minutes);

  if (!date || !preparer || !duration || !getTimeRange(date)) {
    return res.status(400).json({
      message:
  "Provide a valid open date, preparer, and 15-, 30-, 60-, 90-, or 120-minute duration.",

    });
  }

  try {
    const { data, error } = await getBookingAvailability(date, preparer);

    if (error) {
      console.error("Availability error:", error);
      return res.status(500).json({ message: "Could not load availability." });
    }

    const appointments = data ?? [];

    return res.json({
      availableTimes: filterPublicBlackoutTimes(
        preparer,
        date,
        availableTimesFor(date, duration, appointments, true)
      ),
      bookedTimes: [
        ...new Set(appointments.map((item) => item.appointment_time)),
      ],
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return res.status(500).json({ message: "Error fetching availability." });
  }
}

export async function getAppointment(req, res) {
  try {
    const { data: appointment, error } = await getAppointmentByIdService(req.params.id);

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    return res.json(safeAppointment(appointment));
  } catch (error) {
    console.error("Error fetching appointment:", error);
    return res.status(500).json({ message: "Error fetching appointment." });
  }
}

export async function getAppointments(req, res) {
  try {
    const { data, error } = await getAppointmentsService();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json((data ?? []).map(safeAppointment));
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return res.status(500).json({ message: "Error fetching appointments." });
  }
}

export async function createAppointment(req, res) {
  const {
    first_name,
    last_name,
    phone,
    email,
    service,
    tax_preparer,
    appointment_date,
    appointment_time,
    visit_format,
    message,
  } = req.body;

  const duration = getPublicDuration(req.body.duration_minutes);
  const start = toMinutes(appointment_time);

  if (
    !first_name ||
    !last_name ||
    !phone ||
    !email ||
    !service ||
    !tax_preparer ||
    !appointment_date ||
    !duration ||
    start === null
  ) {
    return res.status(400).json({
      message: "Complete all required fields and choose a valid duration.",
    });
  }

  if (!validVisitFormat(visit_format)) {
    return res.status(400).json({ message: "Invalid visit format." });
  }

  if (
    IN_PERSON_ONLY_PUBLIC_PREPARERS.has(tax_preparer) &&
    visit_format !== "in_person"
  ) {
    return res.status(400).json({
      message: "This preparer only offers in-person appointments.",
    });
  }

  if (!meetsPublicBookingNotice(appointment_date, start)) {
    return res.status(409).json({
      message: "This time slot has already passed. Please choose a future time.",
    });
  }

  try {
    const { data: existing, error: existingError } =
      await findExistingAppointmentSlotService({
        appointment_date,
        tax_preparer,
      });

    if (existingError) {
      console.error("Availability lookup error:", existingError);
      return res.status(500).json({ message: "Could not check availability." });
    }

    const allowedTimes = filterPublicBlackoutTimes(
      tax_preparer,
      appointment_date,
      availableTimesFor(appointment_date, duration, existing ?? [], true)
    );

    if (!allowedTimes.includes(appointment_time)) {
      return res.status(409).json({
        message: "That time is unavailable or outside booking hours.",
      });
    }

    const manageToken = crypto.randomBytes(32).toString("hex");
    const manageTokenHash = crypto
      .createHash("sha256")
      .update(manageToken)
      .digest("hex");

    const manageTokenExpiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await createAppointmentService({
      first_name,
      last_name,
      phone,
      email,
      service,
      tax_preparer,
      appointment_date,
      appointment_time,
      duration_minutes: duration,
      message,
      manage_token_hash: manageTokenHash,
      manage_token_expires_at: manageTokenExpiresAt,
      visit_format: visit_format ?? null,
    });

    if (error?.code === "23P01") {
      return res.status(409).json({
        message: "That time overlaps another appointment.",
      });
    }

    if (error) {
      console.error("Create appointment error:", error);
      return res.status(500).json({ message: "Could not create appointment." });
    }

    const newAppointment = data?.[0];

    if (!newAppointment) {
      return res.status(500).json({ message: "Appointment was not returned." });
    }

    let confirmationEmailSent = false;
    try {
      const emailResult = await sendTaxAppointmentRequestEmail(newAppointment, manageToken);
      confirmationEmailSent = Boolean(emailResult?.data?.id);
      if (!confirmationEmailSent) {
        console.error("Tax confirmation email was not accepted:", emailResult?.error || "No delivery ID returned");
      }
    } catch (emailError) {
      console.error("Appointment email error:", emailError);
    }

    try {
      await sendTaxOfficeNotificationEmail(newAppointment);
    } catch (emailError) {
      console.error("Office notification email error:", emailError);
    }

    return res.status(201).json({
      ...safeAppointment(newAppointment),
      confirmationEmailSent,
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return res.status(500).json({ message: "Error creating appointment." });
  }
}

export async function cancelAppointment(req, res) {
  try {
    const { data, error } = await cancelAppointmentService(req.params.id);
    if (error) return res.status(500).json({ message: error.message });

    if (!data?.length) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    try {
      await sendAppointmentCancellationEmail(data[0]);
    } catch (emailError) {
      console.error("Cancellation email failed:", emailError);
    }

    return res.json({
      message: "Appointment cancelled successfully.",
      appointment: safeAppointment(data[0]),
    });
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    return res.status(500).json({ message: "Error cancelling appointment." });
  }
}

export async function archiveAppointment(req, res) {
  try {
    const { data, error } = await archiveAppointmentService(req.params.id);
    if (error) return res.status(500).json({ message: error.message });

    if (!data?.length) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    return res.json({
      message: "Appointment archived successfully.",
      appointment: safeAppointment(data[0]),
    });
  } catch (error) {
    console.error("Error archiving appointment:", error);
    return res.status(500).json({ message: "Error archiving appointment." });
  }
}

export async function updateAppointment(req, res) {
  const { id } = req.params;

  try {
    const { data: current, error: currentError } =
      await getAppointmentByIdService(id);

    if (currentError || !current) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (!validVisitFormat(req.body.visit_format)) {
      return res.status(400).json({ message: "Invalid visit format." });
    }

    const staffDuration = Number(
      req.body.duration_minutes ?? current.duration_minutes
    );

    if (![10, 15, 30, 60, 90, 120].includes(staffDuration)) {
      return res.status(400).json({
        message: "Choose 10, 15, 30, 60, 90, or 120 minutes.",
      });
    }

    const updated = {
      first_name: req.body.first_name ?? current.first_name,
      last_name: req.body.last_name ?? current.last_name,
      phone: req.body.phone ?? current.phone,
      email: req.body.email ?? current.email,
      service: req.body.service ?? current.service,
      tax_preparer: req.body.tax_preparer ?? current.tax_preparer,
      appointment_date: req.body.appointment_date ?? current.appointment_date,
      appointment_time: req.body.appointment_time ?? current.appointment_time,
      duration_minutes: staffDuration,
      message: req.body.message ?? current.message,
      status: req.body.status ?? current.status,
      visit_format: req.body.visit_format ?? current.visit_format,
    };

    if (!updated.tax_preparer) {
      return res.status(400).json({ message: "Invalid preparer." });
    }

    if (["booked", "confirmed"].includes(updated.status)) {
      const start = toMinutes(updated.appointment_time);
      const range = getStaffTimeRange(updated.appointment_date);

      if (
        start === null ||
        !range ||
        start < range.opens ||
        start + staffDuration > range.closes
      ) {
        return res.status(400).json({
          message: "Choose a time within booking hours.",
        });
      }

      const { data: existing, error: existingError } =
        await findConflictingAppointmentService({
          id,
          appointment_date: updated.appointment_date,
          tax_preparer: updated.tax_preparer,
        });

      if (existingError) {
        return res.status(500).json({
          message: "Could not check availability.",
        });
      }

      if (
        (existing ?? []).some((item) => overlaps(start, staffDuration, item))
      ) {
        return res.status(409).json({
          message: "That time overlaps another appointment.",
        });
      }
    }

    const { data, error } = await updateAppointmentService(id, updated);

    if (error?.code === "23P01") {
      return res.status(409).json({
        message: "That time overlaps another appointment.",
      });
    }

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    if (!data?.length) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    const saved = data[0];

    if (
      String(current.appointment_date) !== String(saved.appointment_date) ||
      String(current.appointment_time) !== String(saved.appointment_time) ||
      Number(current.duration_minutes ?? 30) !==
        Number(saved.duration_minutes) ||
      current.tax_preparer !== saved.tax_preparer ||
      current.service !== saved.service ||
      current.visit_format !== saved.visit_format
    ) {
      try {
        await sendAppointmentUpdateEmail(saved);
      } catch (emailError) {
        console.error("Update email failed:", emailError);
      }
    }

    return res.json({
      message: "Appointment updated successfully.",
      appointment: safeAppointment(saved),
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return res.status(500).json({ message: "Error updating appointment." });
  }
}

export async function deleteAppointment(req, res) {
  try {
    const { data, error } = await deleteAppointmentService(req.params.id);
    if (error) return res.status(500).json({ message: error.message });

    if (!data?.length) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    return res.json({
      message: "Appointment deleted successfully.",
      appointment: safeAppointment(data[0]),
    });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return res.status(500).json({ message: "Error deleting appointment." });
  }
}

export async function getStaffAvailability(req, res) {
  const { date, preparer } = req.query;
  const duration = Number(req.query.duration_minutes);
  const range = getStaffTimeRange(date);

  if (!preparer || !range || !STAFF_DURATIONS.includes(duration)) {
    return res.status(400).json({
      message: "Invalid staff availability request.",
    });
  }

  try {
    const { data, error } = await getBookingAvailability(date, preparer);
    if (error) throw error;

    const availableTimes = [];

    for (let start = range.opens; start + duration <= range.closes; start += 5) {
      if (!(data ?? []).some((item) => overlaps(start, duration, item))) {
        availableTimes.push(formatTime(start));
      }
    }

    return res.json({ availableTimes });
  } catch (error) {
    console.error("Staff availability failed:", error);
    return res.status(500).json({ message: "Could not load availability." });
  }
}

export async function createStaffAppointment(req, res) {
  const {
    first_name,
    last_name,
    phone,
    email,
    service,
    tax_preparer,
    appointment_date,
    appointment_time,
    visit_format,
    message,
  } = req.body;

  const duration = Number(req.body.duration_minutes);
  const start = toMinutes(appointment_time);
  const range = getStaffTimeRange(appointment_date);

  if (
    !first_name ||
    !last_name ||
    !phone ||
    !email ||
    !service ||
    !tax_preparer ||
    !VISIT_FORMATS.has(visit_format) ||
    !STAFF_DURATIONS.includes(duration) ||
    start === null ||
    !range ||
    start < range.opens ||
    start + duration > range.closes ||
    start % 5 !== 0
  ) {
    return res.status(400).json({
      message: "Invalid staff booking details.",
    });
  }

  try {
    const { data: existing, error: lookupError } =
      await findExistingAppointmentSlotService({
        appointment_date,
        tax_preparer,
      });

    if (lookupError) throw lookupError;

    if ((existing ?? []).some((item) => overlaps(start, duration, item))) {
      return res.status(409).json({
        message: "That time overlaps another appointment.",
      });
    }

    const manageToken = crypto.randomBytes(32).toString("hex");
    const manageTokenHash = crypto
      .createHash("sha256")
      .update(manageToken)
      .digest("hex");

    const { data, error } = await createAppointmentService({
      first_name,
      last_name,
      phone,
      email,
      service,
      tax_preparer,
      appointment_date,
      appointment_time,
      visit_format,
      duration_minutes: duration,
      message: message || "",
      manage_token_hash: manageTokenHash,
      manage_token_expires_at: new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ).toISOString(),
    });

    if (error?.code === "23P01") {
      return res.status(409).json({
        message: "That time overlaps another appointment.",
      });
    }

    if (error) throw error;

    const appointment = data?.[0];
    if (!appointment) throw new Error("Appointment was not returned.");

    try {
      await sendTaxAppointmentRequestEmail(appointment, manageToken);
      await sendTaxOfficeNotificationEmail(appointment);
    } catch (emailError) {
      console.error("Staff booking email failed:", emailError);
    }

    return res.status(201).json(safeAppointment(appointment));
  } catch (error) {
    console.error("Staff booking failed:", error);
    return res.status(500).json({ message: "Could not create appointment." });
  }
}

export async function createBlockedAppointment(req, res) {
  const {
    tax_preparer,
    appointment_date,
    appointment_time,
    duration_minutes,
    reason,
  } = req.body;

  const duration = Number(duration_minutes ?? 30);
  const start = toMinutes(appointment_time);
  const range = getStaffTimeRange(appointment_date);

  if (
    !tax_preparer ||
    !appointment_date ||
    !appointment_time ||
    !range ||
    start === null ||
    start < range.opens ||
    start + duration > range.closes
  ) {
    return res.status(400).json({
      message: "Provide a valid preparer, date, time, and duration.",
    });
  }

  try {
    const { data: existing, error: lookupError } =
      await findExistingAppointmentSlotService({
        appointment_date,
        tax_preparer,
      });

    if (lookupError) throw lookupError;

    if ((existing ?? []).some((item) => toMinutes(item.appointment_time) === start)) {
      return res.status(409).json({
        message: "That time is already booked or blocked.",
      });
    }

    const { data, error } = await createAppointmentService({
      first_name: "BLOCKED",
      last_name: reason || "Time blocked",
      phone: "0000000000",
      email: "blocked@internal",
      service: "Blocked Time",
      tax_preparer,
      appointment_date,
      appointment_time,
      visit_format: "in_person",
      duration_minutes: duration,
      message: reason || "Time blocked by staff",
      manage_token_hash: null,
      manage_token_expires_at: null,
    });

    if (error) throw error;

    const appointment = data?.[0];
    if (!appointment) throw new Error("Blocked slot was not created.");

    const db = await getDatabase();
    const { ObjectId } = await import("mongodb");
    await db.collection("appointments").updateOne(
      { _id: new ObjectId(appointment.id) },
      { $set: { status: "blocked" } }
    );

    appointment.status = "blocked";
    return res.status(201).json(safeAppointment(appointment));
  } catch (error) {
    console.error("Block time failed:", error);
    return res.status(500).json({ message: "Could not block time." });
  }
}

export async function clearAppointmentMessage(req, res) {
    const { id } = req.params;

    try {
        const db = await getDatabase();
        const { ObjectId } = await import("mongodb");

        // Flexible id match: try ObjectId and string
        let doc = await db.collection("appointments").findOne({ _id: id });
        if (!doc && /^[0-9a-f]{24}$/i.test(String(id))) {
            try {
                const { ObjectId } = await import("mongodb");
                doc = await db.collection("appointments").findOne({ _id: new ObjectId(id) });
            } catch (_) {}
        }
        if (!doc) {
            return res.status(404).json({ message: "Appointment not found." });
        }

        const result = await db.collection("appointments").findOneAndUpdate(
            { _id: doc._id },
            { $set: { message: "" } },
            { returnDocument: "after" }
        );

        const updated = unwrapMongoResult(result);
        if (!updated) {
            return res.status(500).json({ message: "Could not clear message." });
        }

        return res.json({ appointment: { ...updated, id: String(updated._id) } });
    } catch (error) {
        console.error("Clear appointment message failed:", error);
        return res.status(500).json({ message: "Could not clear message." });
    }
}
