import { Link } from "react-router-dom";
import {
  FaCalendarCheck,
  FaClock,
  FaEnvelope,
  FaFax,
  FaMapMarkerAlt,
  FaMobileAlt,
  FaPhoneAlt,
  FaSun,
  FaMoon,
  FaStar,
  FaCloud,
  FaBriefcase,
  FaCalendarAlt,
  FaGlobe,
  FaExternalLinkAlt,
} from "react-icons/fa";
import Contact from "./Contact";

const photos = [
  {
    src: "/purpose-1.jpg",
    alt: "Professional support and collaboration",
  },
  {
    src: "/purpose-3.jpg",
    alt: "People working together",
  },
  {
    src: "/tax-prep-hands.jpg",
    alt: "Tax preparation paperwork and assistance",
  },
];

function FullContact() {
  return (
    <>
      <section className="section full-contact-page" id="contact-details">
        <div className="container">
          <div className="full-contact-heading">
            <p className="eyebrow">
              <FaEnvelope className="full-contact-heading-icon" aria-hidden="true" />
              Contact DPS
            </p>
            <h1>We’re Here to Help</h1>
            <p>
              Have a Question About Tax Preparation, Documents, Business
              Services, or an Appointment? We’re ready to help you find the
              Right Place to Start.
            </p>
          </div>

          <div className="full-contact-intro">
            <p>
              Every Client comes to us with a different situation. Our Team
              listens, Answers General Questions, and helps you understand
              what to bring or how to Schedule a Visit.
            </p>
            <p>
              For your privacy, Please Do Not Send Social Security Numbers,
              Tax Documents, or Other Sensitive Information by Ordinary Email.
            </p>
          </div>

          <div className="full-contact-brand-box">
            <img
              src="/DPS-LOGO1.png"
              alt="DPS Professional Tax Services logo"
              className="full-contact-logo"
            />
            <strong>
              DPS Professional Tax Services
              <span>&amp; Realty Management</span>
            </strong>
          </div>

          <div className="full-contact-cta-row">
            <a href="tel:+19733272340" className="full-contact-cta-btn">
              <FaPhoneAlt aria-hidden="true" />
              Call (973) 327-2340
            </a>
            <a
              href="mailto:dpstax1@gmail.com"
              className="full-contact-cta-btn"
            >
              <FaEnvelope aria-hidden="true" />
              Email Us
            </a>
            <Link to="/booking" className="full-contact-cta-btn">
              <FaCalendarCheck aria-hidden="true" />
              Book Appointment
            </Link>
          </div>

          <div className="full-contact-grid">
            <div className="full-contact-details">
              <h2><FaMapMarkerAlt className="full-contact-icon" aria-hidden="true" /> Office Information</h2>
              <p>
                <FaMapMarkerAlt
                  className="full-contact-icon"
                  aria-hidden="true"
                />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=1811+Springfield+Ave%2C+Maplewood%2C+NJ+07040"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Address: 1811 Springfield Ave, Maplewood, NJ 07040
                </a>
              </p>
              <p>
                <FaPhoneAlt className="full-contact-icon" aria-hidden="true" />
                <a href="tel:+19733272340">Office: (973) 327-2340</a>
              </p>
              <p>
                <FaMobileAlt className="full-contact-icon" aria-hidden="true" />
                <a href="tel:+18627661725">Office Cell: (862) 766-1725</a>
              </p>
              <p>
                <FaFax className="full-contact-icon" aria-hidden="true" />
                <span>Fax: (973) 821-3684</span>
              </p>
              <p>
                <FaEnvelope className="full-contact-icon" aria-hidden="true" />
                <a href="mailto:info@dpstaxpro.com">Email: Info@DPStaxpro.com</a>
              </p>
              <p>
                <FaEnvelope className="full-contact-icon" aria-hidden="true" />
                <a href="mailto:dpstax1@gmail.com">Email: DpsTax1@gmail.com</a>
              </p>

              <div className="full-contact-mini-map">
                <p className="full-contact-mini-map-title">
                  <FaMapMarkerAlt aria-hidden="true" />
                  <span>Find Us in Maplewood</span>
                </p>
                <div className="full-contact-mini-map-frame">
                  <iframe
                    src="https://www.google.com/maps?q=1811+Springfield+Ave+Maplewood+NJ+07040&output=embed"
                    width="100%"
                    height="180"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Small map to the DPS office in Maplewood"
                  />
                </div>
                <a
                  className="full-contact-mini-map-link"
                  href="https://www.google.com/maps/search/?api=1&query=1811+Springfield+Ave%2C+Maplewood%2C+NJ+07040"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Google Maps <FaExternalLinkAlt aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="full-contact-hours" id="hours">
              <h2><FaSun className="full-contact-icon" aria-hidden="true" /> Tax Season Hours</h2>
              <p>
                <FaClock className="full-contact-icon" aria-hidden="true" />
                <span>Monday - Friday: 9:00 AM - 9:00 PM</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--gold">Extended Evening Hours</span>
              </p>
              <p>
                <FaCalendarAlt className="full-contact-icon" aria-hidden="true" />
                <span>Saturday: 10:00 AM - 7:00 PM</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--gold">Weekend Appointments Available</span>
              </p>
              <p>
                <FaSun className="full-contact-icon" aria-hidden="true" />
                <span>Sunday: By Appointment Only</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--gold">Contact The Office for Availability</span>
              </p>
            </div>

            <div className="full-contact-hours">
              <h2><FaBriefcase className="full-contact-icon" aria-hidden="true" /> Off-Season Hours</h2>
              <p>
                <FaBriefcase className="full-contact-icon" aria-hidden="true" />
                <span>Monday - Friday: 10:00 AM - 6:00 PM</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--teal">Standard Business Hours</span>
              </p>
              <p>
                <FaMoon className="full-contact-icon" aria-hidden="true" />
                <span>Saturday: By Appointment</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--teal">Walk-ins Welcome</span>
              </p>
              <p>
                <FaCloud className="full-contact-icon" aria-hidden="true" />
                <span>Sunday: By Appointment Only</span>
                <span className="full-contact-sep"> · </span>
                <span className="full-contact-note full-contact-note--teal">Call to Confirm</span>
              </p>
            </div>
          </div>

          <p className="full-contact-hours-note">
            Hours May Change. Please Call Before Visiting.
          </p>

          <div className="full-contact-photo-grid">
            {photos.map(({ src, alt }) => (
              <div className="full-contact-photo" key={src}>
                <img src={src} alt={alt} loading="lazy" />
              </div>
            ))}
          </div>

          <div className="full-contact-note">
            <strong>Thank you for choosing DPS.</strong> We appreciate the
            Opportunity to Serve our Maplewood Community and Look Forward to
            Helping you take the Next Step.
          </div>
        </div>
      </section>

      <Contact />
    </>
  );
}

export default FullContact;
