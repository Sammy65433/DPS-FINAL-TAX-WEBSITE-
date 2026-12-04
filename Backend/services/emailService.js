import { resend } from "../config/resend.js";
import { env } from "../config/env.js";

async function sendEmail(payload) {
    if (!resend) {
        // Never suppress or fake a production email: this only applies when no
        // API key was configured at all. Booking persistence still proceeds.
        return { data: null, error: null, skipped: true };
    }
    return resend.emails.send(payload);
}

export function buildEmailTemplate({
    first_name,
    service,
    tax_preparer,
    appointment_date,
    appointment_time,
    manageLink,
    message = "",
}) {

    return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
      <h2 style="color:#0f5c54;">Appointment Request Received</h2>
      <p>Hello ${first_name},</p>
      <p>Thank you for booking with DPS Professional Tax Services.</p>
      <p><strong>Service:</strong> ${service}</p>
      <p><strong>Preparer:</strong> ${tax_preparer}</p>
      <p><strong>Date:</strong> ${appointment_date}</p>
      <p><strong>Time:</strong> ${appointment_time}</p>
      <p><strong>Questions or details:</strong> ${message || "None"}</p>
      <p><strong>Phone:</strong> (973) 327-2340</p>
      <p><strong>Location:</strong> 1811 Springfield Ave, Maplewood, NJ 07040</p>
      <p>
  To review your appointment, or request a change to
  your service, preparer, date, or time, click the private link below.
</p>
<p>
  <a href="${manageLink}">Manage My Appointment</a>
</p>
<p>
  If you need help, call our office at
  <a href="tel:+19733272340">(973) 327-2340</a>.
</p>

    </div>
  `;
}

export function buildRealtyEmailTemplate({
    first_name,
    service,
    appointment_date,
    appointment_time,
    appointmentId,
}) {
    const confirmLink =
        `${env.BASE_URL}/api/realty-appointments/${appointmentId}/confirm`;
    const cancelLink =
        `${env.BASE_URL}/api/realty-appointments/${appointmentId}/cancel-from-email`;
    const rescheduleLink = `${env.FRONTEND_URL}/real-estate-booking`;

    return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
      <h2 style="color:#8a6a3f;">Realty Appointment Request Received</h2>
      <p>Hello ${first_name},</p>
      <p>Thank you for contacting DPS Realty.</p>
      <p><strong>Service:</strong> ${service}</p>
      <p><strong>Date:</strong> ${appointment_date || "Not provided"}</p>
      <p><strong>Time:</strong> ${appointment_time || "Not provided"}</p>
      <p>Please confirm, cancel, or reschedule your request using the buttons below:</p>
      <div style="margin:20px 0;">
        <a href="${confirmLink}" style="display:inline-block;padding:12px 18px;margin-right:10px;background:#2ca79b;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
          Confirm Request
        </a>
        <a href="${cancelLink}" style="display:inline-block;padding:12px 18px;margin-right:10px;background:#a12626;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
          Cancel Request
        </a>
        <a href="${rescheduleLink}" style="display:inline-block;padding:12px 18px;background:#6f42a8;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
          Reschedule Request
        </a>
      </div>
      <p>We will contact you soon to follow up on your request.</p>
      <p>Thank you,<br />DPS Realty</p>
    </div>
  `;
}

export async function sendAppointmentUpdateEmail(appointment) {
    try {
        const result = await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: appointment.email,
            subject: "Your DPS Tax Appointment Has Been Updated",
            html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
          <h2 style="color:#0f5c54;">Appointment Updated</h2>
          <p>Hello ${appointment.first_name},</p>
          <p>Your appointment has been updated.</p>
          <p><strong>Service:</strong> ${appointment.service}</p>
          <p><strong>Preparer:</strong> ${appointment.tax_preparer}</p>
          <p><strong>New Date:</strong> ${appointment.appointment_date}</p>
          <p><strong>New Time:</strong> ${appointment.appointment_time}</p>
          <p><strong>Questions or details:</strong> ${appointment.message || "None"}</p>
          <p><strong>Phone:</strong> (973) 327-2340</p>
          <p><strong>Location:</strong> 1811 Springfield Ave, Maplewood, NJ 07040</p>
          <p>If you have any questions, please contact our office.</p>
          <p>Thank you,<br />DPS Professional Tax Services</p>
        </div>
      `,
        });

        if (result.error) {
            console.error("Updated appointment email failed:", result.error);
        } else {
            console.log("Updated appointment email sent:", result?.data?.id ?? result);
        }
        return result;
    } catch (error) {
        console.error("Error sending updated appointment email:", error);
        return { data: null, error: { message: error.message } };
    }
}

export async function sendRealtyUpdateEmail(appointment) {
    try {
        const result = await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: appointment.email,
            subject: "Your DPS Realty Appointment Has Been Updated",
            html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
          <h2 style="color:#8a6a3f;">Realty Appointment Updated</h2>
          <p>Hello ${appointment.first_name},</p>
          <p>Your realty appointment has been updated.</p>
          <p><strong>Service:</strong> ${appointment.service}</p>
          <p><strong>New Date:</strong> ${appointment.appointment_date || "Not provided"}</p>
          <p><strong>New Time:</strong> ${appointment.appointment_time || "Not provided"}</p>
          <p><strong>Phone:</strong> ${appointment.phone}</p>
          <p><strong>Location:</strong> 1811 Springfield Ave, Maplewood, NJ 07040</p>
          <p>If you have any questions, please contact our office.</p>
          <p>Thank you,<br />DPS Realty</p>
        </div>
      `,
        });

        if (result.error) {
            console.error("Updated realty appointment email failed:", result.error);
        } else {
            console.log("Updated realty appointment email sent:", result?.data?.id ?? result);
        }
        return result;
    } catch (error) {
        console.error("Error sending updated realty appointment email:", error);
        return { data: null, error: { message: error.message } };
    }
}

export async function sendRealtyCancellationEmail(appointment) {
    try {
        await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: appointment.email,
            subject: "Your DPS Realty Appointment Has Been Cancelled",
            html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
          <h2 style="color:#a12626;">Realty Appointment Cancelled</h2>
          <p>Hello ${appointment.first_name},</p>
          <p>Your realty appointment has been cancelled.</p>
          <p><strong>Service:</strong> ${appointment.service}</p>
          <p><strong>Date:</strong> ${appointment.appointment_date || "Not provided"}</p>
          <p><strong>Time:</strong> ${appointment.appointment_time || "Not provided"}</p>
          <p>If you would like a new appointment, please book again or call (973) 327-2340.</p>
          <p>Thank you,<br />DPS Realty</p>
        </div>
      `,
        });
    } catch (error) {
        console.error("Error sending realty cancellation email:", error);
    }
}

export async function sendTaxAppointmentRequestEmail(appointment, manageToken) {
    try {
        const manageLink =
            `${env.FRONTEND_URL}/manage-appointment?token=${encodeURIComponent(manageToken)}`;

        const emailResult = await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: appointment.email,
            subject: "Your DPS Tax Appointment Request",
            html: buildEmailTemplate({
                first_name: appointment.first_name,
                service: appointment.service,
                tax_preparer: appointment.tax_preparer,
                appointment_date: appointment.appointment_date,
                appointment_time: appointment.appointment_time,
                manageLink,
                message: appointment.message ?? "",
            }),
        });

        console.log("Tax email result:", emailResult);
        return emailResult;
    } catch (emailError) {
        console.error("Error sending tax confirmation email:", emailError);
        return { data: null, error: { message: emailError.message } };
    }
}


export async function sendTaxOfficeNotificationEmail(appointment) {
    try {
        await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: process.env.OFFICE_NOTIFICATION_EMAIL,
            subject: "New DPS Tax Appointment Booked",
            html: `
        <h2>New Tax Appointment Booked</h2>
        <p><strong>Name:</strong> ${appointment.first_name} ${appointment.last_name}</p>
        <p><strong>Phone:</strong> ${appointment.phone}</p>
        <p><strong>Email:</strong> ${appointment.email}</p>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>Preparer:</strong> ${appointment.tax_preparer}</p>
        <p><strong>Date:</strong> ${appointment.appointment_date}</p>
        <p><strong>Time:</strong> ${appointment.appointment_time}</p>
        <p><strong>Message:</strong> ${appointment.message || "None"}</p>
        <p><a href="${env.FRONTEND_URL}/admin">Open Admin Panel</a></p>
      `,
        });
    } catch (officeEmailError) {
        console.error("Error sending office notification email:", officeEmailError);
    }
}

export async function sendRealtyAppointmentRequestEmail(appointment) {
    try {
        const emailResult = await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: appointment.email,
            subject: "Your DPS Realty Appointment Request",
            html: buildRealtyEmailTemplate({
                first_name: appointment.first_name,
                service: appointment.service,
                appointment_date: appointment.appointment_date,
                appointment_time: appointment.appointment_time,
                appointmentId: appointment.id,
            }),
        });

        console.log("Realty email result:", emailResult);
        return emailResult;
    } catch (emailError) {
        console.error("Error sending realty confirmation email:", emailError);
        return { data: null, error: { message: emailError.message } };
    }
}

export async function sendRealtyOfficeNotificationEmail(appointment) {
    try {
        await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: "appointments@dpstaxpro.com",
            subject: "New DPS Realty Request",
            html: `
        <h2>New Realty Appointment Request</h2>
        <p><strong>Name:</strong> ${appointment.first_name} ${appointment.last_name}</p>
        <p><strong>Phone:</strong> ${appointment.phone}</p>
        <p><strong>Email:</strong> ${appointment.email}</p>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>Date:</strong> ${appointment.appointment_date || "Not provided"}</p>
        <p><strong>Time:</strong> ${appointment.appointment_time || "Not provided"}</p>
        <p><strong>Duration:</strong> ${appointment.duration_minutes || 30} minutes</p>
        <p><strong>Message:</strong> ${appointment.message || "None"}</p>
      `,
        });
    } catch (officeEmailError) {
        console.error("Error sending office realty notification email:", officeEmailError);
    }
}

export async function sendBulkEmails({ emails, subject, html }) {
    const results = [];

    for (const email of emails) {
        try {
            const result = await sendEmail({
                from: "appointments@dpstaxpro.com",
                to: email,
                subject,
                html,
            });

            results.push({
                email,
                success: true,
                id: result?.data?.id || null,
            });
        } catch (error) {
            results.push({
                email,
                success: false,
                error: error.message || "Unknown email error",
            });
        }
        
    }
    

    return results;
}
export async function sendCustomerConfirmationEmail({ email, firstName, token }) {
    const confirmLink =
        `${env.FRONTEND_URL}/client-confirm?token=${encodeURIComponent(token)}`;

    try {
        const result = await sendEmail({
            from: "appointments@dpstaxpro.com",
            to: email,
            subject: "Confirm your DPS client account",
            html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
          <h2 style="color:#0f5c54;">Confirm Your DPS Client Account</h2>
          <p>Hello ${firstName || "there"},</p>
          <p>You just created a DPS client account with this email address. To
          finish setting it up — connect it to your DPS invitation, book
          appointments, and upload documents — confirm your email below:</p>
          <div style="margin:24px 0;">
            <a href="${confirmLink}" style="display:inline-block;padding:12px 20px;background:#0f5c54;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
              Confirm My Email
            </a>
          </div>
          <p>If the button doesn't work, paste this address into your browser:</p>
          <p style="word-break:break-all;">${confirmLink}</p>
          <p>This confirmation link expires in 24 hours. If you did not create
          a DPS client account, ignore this email — nothing will change.</p>
          <p>Need help? Call (973) 327-2340 or visit
          <a href="${env.FRONTEND_URL}">${env.FRONTEND_URL}</a>.</p>
          <p>Thank you,<br />DPS Professional Tax Services</p>
        </div>
      `,
        });

        console.log("Customer confirmation email sent:", result?.data?.id ?? result);
    } catch (error) {
        console.error("Error sending customer confirmation email:", error);
    }
}

export async function sendCustomerResetEmail({ email, firstName, token }) {
  const resetLink =
    `${env.FRONTEND_URL}/client-reset?token=${encodeURIComponent(token)}`;

  try {
    const result = await sendEmail({
      from: "appointments@dpstaxpro.com",
      to: email,
      subject: "Reset your DPS client account password",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
          <h2 style="color:#0f5c54;">Password Reset Request</h2>
          <p>Hello ${firstName || "there"},</p>
          <p>We received a request to reset the password for your DPS client
          account. Click the button below within one hour to choose a new
          password (at least 12 characters):</p>
          <div style="margin:24px 0;">
            <a href="${resetLink}" style="display:inline-block;padding:12px 20px;background:#0f5c54;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
              Reset My Password
            </a>
          </div>
          <p>If the button doesn't work, paste this address into your browser:</p>
          <p style="word-break:break-all;">${resetLink}</p>
          <p>If you did not request a password reset, ignore this email — your
          current password keeps working.</p>
          <p>Thank you,<br />DPS Professional Tax Services</p>
        </div>
      `,
    });

    console.log("Customer reset email sent:", result?.data?.id ?? result);
  } catch (error) {
    console.error("Error sending customer reset email:", error);
  }
}

export async function sendCustomerRescheduleEmail(appointment, manageToken) {
  const manageLink =
    `${env.FRONTEND_URL}/manage-appointment?token=${encodeURIComponent(manageToken)}`;

  const result = await sendEmail({
    from: "appointments@dpstaxpro.com",
    to: appointment.email,
    subject: "Your DPS Appointment Was Rescheduled",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Appointment Updated</h2>
        <p>Your appointment details have changed:</p>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>Preparer:</strong> ${appointment.tax_preparer}</p>
        <p><strong>Date:</strong> ${appointment.appointment_date}</p>
        <p><strong>Time:</strong> ${appointment.appointment_time}</p>
        <p><strong>Questions or details:</strong> ${appointment.message || "None"}</p>
        <p><a href="${manageLink}">Review or Change My Appointment</a></p>
        <p>If you did not make this change, call (973) 327-2340.</p>
      </div>
    `,
  });

  if (result.error) {
    console.error("Reschedule email failed:", result.error);
  } else {
    console.log("Reschedule email sent:", result?.data?.id ?? result);
  }

  return result;
}
export async function sendAppointmentCancellationEmail(appointment) {
  const date = appointment.appointment_date ? new Date(appointment.appointment_date + "T00:00:00") : null;
  const isWeekend = date && (date.getDay() === 0 || date.getDay() === 6);
  const subject = isWeekend
    ? "Your DPS Appointment Request Was Declined"
    : "Your DPS Appointment Was Cancelled";
  const heading = isWeekend ? "Appointment Declined" : "Appointment Cancelled";
  const message = isWeekend
    ? "Your appointment request for this date was declined by our office. Please contact us to find another time."
    : "Your appointment has been cancelled.";

  const result = await sendEmail({
    from: "appointments@dpstaxpro.com",
    to: appointment.email,
    subject,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>${heading}</h2>
        <p>Hello ${appointment.first_name},</p>
        <p>${message}</p>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>Preparer:</strong> ${appointment.tax_preparer}</p>
        <p><strong>Date:</strong> ${appointment.appointment_date}</p>
        <p><strong>Time:</strong> ${appointment.appointment_time}</p>
        <p><strong>Questions or details:</strong> ${appointment.message || "None"}</p>
        <p>If you have questions, call (973) 327-2340.</p>
      </div>
    `,
  });

  if (result.error) throw result.error;
  return result;
}
