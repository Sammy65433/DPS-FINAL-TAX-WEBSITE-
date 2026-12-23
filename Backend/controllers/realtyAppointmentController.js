import {
    archiveRealtyAppointmentService,
    cancelRealtyAppointmentService,
    confirmRealtyAppointmentService,
    createRealtyAppointmentService,
    deleteRealtyAppointmentService,
    getRealtyAppointmentByIdService,
    getRealtyAppointmentsService,
    updateRealtyAppointmentService,
} from "../services/realtyAppointmentService.js";
import { getBookingAvailability } from "../services/availabilityService.js";
import {
    sendRealtyAppointmentRequestEmail,
    sendRealtyCancellationEmail,
    sendRealtyOfficeNotificationEmail,
    sendRealtyUpdateEmail,
} from "../services/emailService.js";
import {
    availableTimesFor,
    getPublicDuration,
    getStaffTimeRange,
    getTimeRange,
    meetsPublicBookingNotice,
    overlaps,
    REALTY_PREPARER,
    STAFF_DURATIONS,
    toMinutes,
    validVisitFormat,
    VISIT_FORMATS,
} from "../utils/bookingRules.js";

const REALTY_SERVICES = new Set([
    "Buying a Home",
    "Selling a Home",
    "Renting",
    "Investment Property",
    "Real Estate Consultation",
]);
const REALTY_STATUSES = new Set([
    "pending",
    "booked",
    "confirmed",
    "cancelled",
    "archived",
    "blocked",
]);
const ACTIVE_REALTY_STATUSES = new Set(["pending", "booked", "confirmed", "blocked"]);

function hasRequiredClientFields({ first_name, last_name, phone, email, service, appointment_date, appointment_time }) {
    return Boolean(
        first_name &&
        last_name &&
        phone &&
        email &&
        service &&
        appointment_date &&
        appointment_time
    );
}

function isSameAppointment(item, id) {
    return String(item?.id ?? item?._id ?? "") === String(id);
}

export async function getRealtyAppointment(req, res) {
    try {
        const { data: appointment, error } =
            await getRealtyAppointmentByIdService(req.params.id);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!appointment) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        res.json(appointment);
    } catch (error) {
        console.error("Error fetching realty appointment:", error);
        res.status(500).json({ message: "Error fetching realty appointment." });
    }
}

export async function getRealtyAppointments(req, res) {
    try {
        const { data, error } = await getRealtyAppointmentsService();

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        res.json(data);
    } catch (error) {
        console.error("Error fetching realty appointments:", error);
        res.status(500).json({ message: "Error fetching realty appointments." });
    }
}

export async function createRealtyAppointment(req, res) {
    const {
        first_name,
        last_name,
        phone,
        email,
        service,
        appointment_date,
        appointment_time,
        message,
    } = req.body;
    const visit_format = req.body.visit_format || null;
    const duration = getPublicDuration(req.body.duration_minutes ?? 30);
    const start = toMinutes(appointment_time);

    if (
        !hasRequiredClientFields(req.body) ||
        !REALTY_SERVICES.has(service) ||
        !validVisitFormat(visit_format) ||
        !duration ||
        !getTimeRange(appointment_date) ||
        start === null
    ) {
        return res.status(400).json({
            message: "Provide the client details, real estate service, and a valid date and time.",
        });
    }

    if (!meetsPublicBookingNotice(appointment_date, start)) {
        return res.status(409).json({
            message: "This time slot has already passed. Please choose a future time.",
        });
    }

    try {
        // Never trust the browser's slot list: another client may have booked it
        // while the form was open. Check both tax blocks and realty requests.
        const { data: existing, error: availabilityError } =
            await getBookingAvailability(appointment_date, REALTY_PREPARER);

        if (availabilityError) throw availabilityError;

        const allowedTimes = availableTimesFor(
            appointment_date,
            duration,
            existing ?? [],
            true
        );

        if (!allowedTimes.includes(appointment_time)) {
            return res.status(409).json({
                message: "That time is unavailable or outside booking hours.",
            });
        }

        const { data, error } = await createRealtyAppointmentService({
            first_name,
            last_name,
            phone,
            email,
            service,
            tax_preparer: REALTY_PREPARER,
            appointment_date,
            appointment_time,
            duration_minutes: duration,
            message: message || "",
            visit_format,
        });

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        const newRealtyAppointment = data?.[0];
        if (!newRealtyAppointment) {
            return res.status(500).json({ message: "Realty appointment was not returned." });
        }

        // A saved booking must still succeed if the email provider is down.
        let confirmationEmailSent = false;
        try {
            const emailResult = await sendRealtyAppointmentRequestEmail(newRealtyAppointment);
            confirmationEmailSent = Boolean(emailResult?.data?.id);
            if (!confirmationEmailSent) {
                console.error("Realty confirmation email was not accepted:", emailResult?.error || "No delivery ID returned");
            }
        } catch (emailError) {
            console.error("Realty booking email failed:", emailError);
        }

        try {
            await sendRealtyOfficeNotificationEmail(newRealtyAppointment);
        } catch (emailError) {
            console.error("Realty office notification email failed:", emailError);
        }

        return res.status(201).json({
            ...newRealtyAppointment,
            confirmationEmailSent,
        });
    } catch (error) {
        console.error("Error creating realty appointment:", error);
        return res.status(500).json({ message: "Error creating realty appointment." });
    }
}

export async function createStaffRealtyAppointment(req, res) {
    const {
        first_name,
        last_name,
        phone,
        email,
        service,
        appointment_date,
        appointment_time,
        message,
        visit_format,
    } = req.body;
    const duration = Number(req.body.duration_minutes ?? 30);
    const start = toMinutes(appointment_time);
    const range = getStaffTimeRange(appointment_date);

    if (
        !hasRequiredClientFields(req.body) ||
        !REALTY_SERVICES.has(service) ||
        !VISIT_FORMATS.has(visit_format) ||
        !STAFF_DURATIONS.includes(duration) ||
        !range ||
        start === null ||
        start < range.opens ||
        start + duration > range.closes ||
        start % 5 !== 0
    ) {
        return res.status(400).json({
            message: "Provide valid client, service, date, time, duration, and meeting details.",
        });
    }

    if (!meetsPublicBookingNotice(appointment_date, start)) {
        return res.status(409).json({
            message: "This time slot has already passed. Please choose a future time.",
        });
    }

    try {
        const { data: existing, error: availabilityError } =
            await getBookingAvailability(appointment_date, REALTY_PREPARER);

        if (availabilityError) throw availabilityError;

        if ((existing ?? []).some((item) => overlaps(start, duration, item))) {
            return res.status(409).json({
                message: "That time is already booked or blocked.",
            });
        }

        const { data, error } = await createRealtyAppointmentService(
            {
                first_name,
                last_name,
                phone,
                email,
                service,
                tax_preparer: REALTY_PREPARER,
                appointment_date,
                appointment_time,
                duration_minutes: duration,
                message: message || "",
                visit_format,
            },
            { status: "confirmed" }
        );

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        const newRealtyAppointment = data?.[0];
        if (!newRealtyAppointment) {
            return res.status(500).json({ message: "Realty appointment was not returned." });
        }

        try {
            await sendRealtyAppointmentRequestEmail(newRealtyAppointment);
            await sendRealtyOfficeNotificationEmail(newRealtyAppointment);
        } catch (emailError) {
            console.error("Staff realty booking email failed:", emailError);
        }

        return res.status(201).json(newRealtyAppointment);
    } catch (error) {
        console.error("Error creating staff realty appointment:", error);
        return res.status(500).json({ message: "Error creating realty appointment." });
    }
}

export async function confirmRealtyAppointmentFromEmail(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await confirmRealtyAppointmentService(id);

        if (error) {
            return res.status(500).send("<h2>Error confirming realty request.</h2>");
        }

        if (!data || data.length === 0) {
            console.error("Realty confirm not found for id:", id);
            return res.status(404).send("<h2>Realty request not found.</h2>");
        }

        res.send(`
      <div style="font-family: Arial, sans-serif; padding: 30px;">
        <h2 style="color: #8a6a3f;">Realty Request Confirmed</h2>
        <p>Your realty request has been successfully confirmed.</p>
        <p>Thank you for choosing DPS Realty.</p>
      </div>
    `);
    } catch (error) {
        console.error("Error confirming realty request:", error);
        res.status(500).send("<h2>Error confirming realty request.</h2>");
    }
}

export async function cancelRealtyAppointmentFromEmail(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await cancelRealtyAppointmentService(id);

        if (error) {
            return res.status(500).send("<h2>Error cancelling realty request.</h2>");
        }

        if (!data || data.length === 0) {
            return res.status(404).send("<h2>Realty request not found.</h2>");
        }

        await sendRealtyCancellationEmail(data[0]);

        res.send(`
      <div style="font-family: Arial, sans-serif; padding: 30px;">
        <h2 style="color: #a12626;">Realty Request Cancelled</h2>
        <p>Your realty request has been cancelled successfully.</p>
        <p>If you would like to reschedule, please contact DPS Realty.</p>
      </div>
    `);
    } catch (error) {
        console.error("Error cancelling realty request:", error);
        res.status(500).send("<h2>Error cancelling realty request.</h2>");
    }
}

export async function updateRealtyAppointment(req, res) {
    const { id } = req.params;

    try {
        const { data: currentAppointment, error: currentError } =
            await getRealtyAppointmentByIdService(id);

        if (currentError) {
            return res.status(500).json({ message: currentError.message });
        }

        if (!currentAppointment) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        const duration = Number(
            req.body.duration_minutes ?? currentAppointment.duration_minutes ?? 30
        );
        const updated = {
            first_name: req.body.first_name ?? currentAppointment.first_name,
            last_name: req.body.last_name ?? currentAppointment.last_name,
            phone: req.body.phone ?? currentAppointment.phone,
            email: req.body.email ?? currentAppointment.email,
            service: req.body.service ?? currentAppointment.service,
            tax_preparer: REALTY_PREPARER,
            appointment_date:
                req.body.appointment_date ?? currentAppointment.appointment_date,
            appointment_time:
                req.body.appointment_time ?? currentAppointment.appointment_time,
            duration_minutes: duration,
            message: req.body.message ?? currentAppointment.message ?? "",
            status: req.body.status ?? currentAppointment.status,
            visit_format:
                req.body.visit_format ?? currentAppointment.visit_format ?? null,
        };

        if (
            !hasRequiredClientFields(updated) ||
            !REALTY_SERVICES.has(updated.service) ||
            !REALTY_STATUSES.has(updated.status) ||
            !validVisitFormat(updated.visit_format) ||
            ![...STAFF_DURATIONS, 90, 120].includes(duration)
        ) {
            return res.status(400).json({ message: "Invalid realty appointment details." });
        }

        if (ACTIVE_REALTY_STATUSES.has(updated.status)) {
            const start = toMinutes(updated.appointment_time);
            const range = getStaffTimeRange(updated.appointment_date);

            if (
                start === null ||
                !range ||
                start < range.opens ||
                start + duration > range.closes ||
                start % 5 !== 0
            ) {
                return res.status(400).json({
                    message: "Choose a time within booking hours.",
                });
            }

            const { data: existing, error: availabilityError } =
                await getBookingAvailability(updated.appointment_date, REALTY_PREPARER);

            if (availabilityError) throw availabilityError;

            const conflicts = (existing ?? []).filter(
                (item) => !isSameAppointment(item, id)
            );

            if (conflicts.some((item) => overlaps(start, duration, item))) {
                return res.status(409).json({
                    message: "That time is already booked or blocked.",
                });
            }
        }

        const { data, error } = await updateRealtyAppointmentService(id, updated);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!data?.length) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        const updatedAppointment = data[0];

        if (
            String(currentAppointment.appointment_date) !==
                String(updatedAppointment.appointment_date) ||
            String(currentAppointment.appointment_time) !==
                String(updatedAppointment.appointment_time)
        ) {
            try {
                await sendRealtyUpdateEmail(updatedAppointment);
            } catch (emailError) {
                console.error("Realty update email failed:", emailError);
            }
        }

        return res.json({
            message: "Realty appointment updated successfully.",
            appointment: updatedAppointment,
        });
    } catch (error) {
        console.error("Error updating realty appointment:", error);
        return res.status(500).json({ message: "Error updating realty appointment." });
    }
}

export async function confirmRealtyAppointment(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await confirmRealtyAppointmentService(id);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        res.json({
            message: "Realty request confirmed successfully.",
            appointment: data[0],
        });
    } catch (error) {
        console.error("Error confirming realty request:", error);
        res.status(500).json({ message: "Error confirming realty request." });
    }
}

export async function cancelRealtyAppointment(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await cancelRealtyAppointmentService(id);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        await sendRealtyCancellationEmail(data[0]);

        res.json({
            message: "Realty request cancelled successfully.",
            appointment: data[0],
        });
    } catch (error) {
        console.error("Error cancelling realty request:", error);
        res.status(500).json({ message: "Error cancelling realty request." });
    }
}

export async function archiveRealtyAppointment(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await archiveRealtyAppointmentService(id);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        res.json({
            message: "Realty request archived successfully.",
            appointment: data[0],
        });
    } catch (error) {
        console.error("Error archiving realty request:", error);
        res.status(500).json({ message: "Error archiving realty request." });
    }
}

export async function deleteRealtyAppointment(req, res) {
    const { id } = req.params;

    try {
        const { data, error } = await deleteRealtyAppointmentService(id);

        if (error) {
            return res.status(500).json({ message: error.message });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Realty request not found." });
        }

        res.json({
            message: "Realty request deleted successfully.",
            appointment: data[0],
        });
    } catch (error) {
        console.error("Error deleting realty request:", error);
        res.status(500).json({ message: "Error deleting realty request." });
    }
}
