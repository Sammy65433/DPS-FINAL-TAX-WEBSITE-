import { useEffect, useState } from "react";
import {
  FaHome,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaCalendarAlt,
  FaClock,
  FaCommentDots,
} from "react-icons/fa";

const REALTY_PREPARER = "DPS Realty";

function easternTodayKey() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function RealtyBookingForm() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    service: "",
    appointment_date: "",
    appointment_time: "",
    visit_format: "",
    message: "",
  });

  const [status, setStatus] = useState({ message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityVersion, setAvailabilityVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setAvailableTimes([]);
    setAvailabilityError("");

    if (!formData.appointment_date) return () => controller.abort();

    async function loadAvailability() {
      setLoadingTimes(true);
      try {
        const params = new URLSearchParams({
          date: formData.appointment_date,
          preparer: REALTY_PREPARER,
          duration_minutes: "30",
        });
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/appointments/availability?${params}`,
          { signal: controller.signal }
        );
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !Array.isArray(data.availableTimes)) {
          throw new Error(data.message || "Could not load available times.");
        }
        if (!controller.signal.aborted) setAvailableTimes(data.availableTimes);
      } catch (error) {
        if (error.name !== "AbortError" && !controller.signal.aborted) {
          setAvailabilityError(error.message || "Could not load available times.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingTimes(false);
      }
    }

    loadAvailability();
    return () => controller.abort();
  }, [formData.appointment_date, availabilityVersion]);

  function handleChange(e) {
    const { name, value } = e.target;
    setStatus({ message: "", type: "" });
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "appointment_date" ? { appointment_time: "" } : {}),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!availableTimes.includes(formData.appointment_time)) {
      setStatus({
        message: "Choose an available date and time.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ message: "Sending...", type: "sending" });

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/realty-appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...formData, duration_minutes: 30 }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStatus({
          message: data.confirmationEmailSent === false
            ? "Your real estate request is booked, but the confirmation email could not be sent. Call (973) 327-2340 and we’ll resend it."
            : "Thank you. Your real estate request has been sent. Check your email for confirmation details.",
          type: "success",
        });

        setFormData({
          first_name: "",
          last_name: "",
          phone: "",
          email: "",
          service: "",
          appointment_date: "",
          appointment_time: "",
          visit_format: "",
          message: "",
        });
      } else {
        setStatus({
          message: data.message || "Something went wrong. Please try again.",
          type: "error",
        });
        if (data.message?.includes("unavailable") || data.message?.includes("passed")) {
          setFormData((current) => ({ ...current, appointment_time: "" }));
          setAvailabilityVersion((current) => current + 1);
        }
      }
    } catch (error) {
      setStatus({
        message: "Could not connect to the real estate server.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="section realty-booking-section" data-aos="fade-up">
      <div className="container">
        <div className="realty-booking-heading">
          <p className="eyebrow">Book Real Estate Support</p>
          <h2 className="h2-sub">Book a Real Estate Appointment</h2>
          <p className="section-text">
            Schedule a consultation for buying, selling, rentals, or investment
            property support with our trusted real estate partner.
          </p>
        </div>

        <div className="realty-form">
          <div className="realty-form-title">
            <FaHome className="realty-form-title-icon" />
            <h4>Real Estate Appointment Request</h4>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="realty-field">
              <label htmlFor="first_name">
                <FaUser />
                <span>First Name</span>
              </label>
              <input
                id="first_name"
                type="text"
                name="first_name"
                placeholder="First Name"
                required
                value={formData.first_name}
                onChange={handleChange}
              />
            </div>

            <div className="realty-field">
              <label htmlFor="last_name">
                <FaUser />
                <span>Last Name</span>
              </label>
              <input
                id="last_name"
                type="text"
                name="last_name"
                placeholder="Last Name"
                required
                value={formData.last_name}
                onChange={handleChange}
              />
            </div>

            <div className="realty-field">
              <label htmlFor="phone">
                <FaPhoneAlt />
                <span>Phone Number</span>
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="Phone Number"
                required
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="realty-field">
              <label htmlFor="email">
                <FaEnvelope />
                <span>Email Address</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="Email Address"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="realty-field">
              <label htmlFor="service">
                <FaHome />
                <span>Real Estate Service</span>
              </label>
              <select
                id="service"
                name="service"
                required
                value={formData.service}
                onChange={handleChange}
              >
                <option value="">Select Real Estate Service</option>
                <option value="Buying a Home">Buying a Home</option>
                <option value="Selling a Home">Selling a Home</option>
                <option value="Renting">Renting</option>
                <option value="Investment Property">Investment Property</option>
                <option value="Real Estate Consultation">Real Estate Consultation</option>
              </select>
            </div>

            <div className="realty-field">
              <label htmlFor="appointment_date">
                <FaCalendarAlt />
                <span>Preferred Date</span>
              </label>
              <input
                id="appointment_date"
                type="date"
                name="appointment_date"
                min={easternTodayKey()}
                required
                value={formData.appointment_date}
                onChange={handleChange}
              />
            </div>

            <div className="realty-field">
              <label htmlFor="appointment_time">
                <FaClock />
                <span>Preferred Time</span>
              </label>
              <select
                id="appointment_time"
                name="appointment_time"
                required
                disabled={
                  !formData.appointment_date ||
                  loadingTimes ||
                  Boolean(availabilityError) ||
                  availableTimes.length === 0
                }
                value={formData.appointment_time}
                onChange={handleChange}
              >
                <option value="">
                  {loadingTimes ? "Loading available times..." : "Select Time"}
                </option>
                {availableTimes.map((time) => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {availabilityError && (
                <p className="form-status error">{availabilityError}</p>
              )}
              {formData.appointment_date &&
                !loadingTimes &&
                !availabilityError &&
                availableTimes.length === 0 && (
                  <p className="form-status error">
                    No available times for this date. Please choose another day.
                  </p>
                )}
            </div>

            <div className="realty-field">
              <label htmlFor="visit_format">
                <FaCommentDots />
                <span>How would you like to meet?</span>
              </label>
              <select
                id="visit_format"
                name="visit_format"
                value={formData.visit_format}
                onChange={handleChange}
              >
                <option value="">Choose a meeting option</option>
                <option value="in_person">In Person</option>
                <option value="virtual">By Video or Phone</option>
                <option value="phone">Phone Call</option>
              </select>
            </div>

            <div className="realty-field realty-field-full">
              <label htmlFor="message">
                <FaCommentDots />
                <span>Additional Details</span>
              </label>
              <textarea
                id="message"
                name="message"
                placeholder="Tell us what kind of real estate help you need"
                value={formData.message}
                onChange={handleChange}
              />
            </div>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Book Real Estate Appointment"}
            </button>

            {status.message && (
              <p className={`form-status ${status.type}`}>{status.message}</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

export default RealtyBookingForm;
