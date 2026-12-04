import { Link } from "react-router-dom";
import {
  FaCalendarAlt,
  FaCalendarCheck,
  FaCalendarPlus,
  FaClipboardList,
  FaCloudUploadAlt,
  FaDownload,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFileAlt,
  FaGlobe,
  FaLanguage,
  FaMoneyCheckAlt,
  FaPhoneAlt,
  FaQuestionCircle,
  FaSearchDollar,
  FaSyncAlt,
} from "react-icons/fa";

const questions = [
  {
    icon: FaFileAlt,
    image: "/notary2.jpg",
    title: "What should I bring to my tax appointment?",
    answer:
      "Bring a valid photo ID, tax identification information, income records, and documents related to deductions, credits, dependents, or business income. Prior-year returns and IRS letters may also help.",
  },
  {
    icon: FaCalendarCheck,
    image: "/walk-ins1.jpg",
    title: "Do you accept walk-ins?",
    answer:
      "Walk-ins may be accepted depending on availability. Booking ahead helps reserve time with the right team member.",
  },
  {
    icon: FaLanguage,
    image: "/language1.jpg",
    title: "Do you offer help in multiple languages?",
    answer:
      "Ask our team about support in English, Kreyòl, French, and Spanish when scheduling your appointment. The website also has a translation menu for these languages.",
  },
  {
    icon: FaSyncAlt,
    image: "/tax-prep-people.jpg",
    title: "How do I reschedule or cancel my appointment?",
    answer:
      "Use the private “Manage My Appointment” link in your confirmation email to review, reschedule, or cancel. You can also call (973) 327-2340 for help.",
  },
  {
    icon: FaCloudUploadAlt,
    image: "/tax-prep-hands.jpg",
    title: "Where do I upload my tax documents?",
    answer:
      "Use the secure CCH iFirm client portal linked from the Book Appointment page. Please do not email completed forms or send sensitive documents through the public contact form.",
  },
  {
    icon: FaCalendarPlus,
    image: "/officelocation-1.jpg",
    title: "How do I book an appointment?",
    answer:
      "Book online any time from the Book Appointment page and choose tax or realty service. After booking, you’ll receive a confirmation email with a private link to manage your appointment.",
  },
];

const deadlineYears = [
  {
    year: "2027",
    taxYear: "2026",
    status: "Upcoming filing season",
    dates: [
      { title: "Individual filing", date: "April 15, 2027" },
      { title: "S Corporation", date: "March 15, 2027" },
      {
        title: "Partnerships and multi-member LLCs taxed as partnerships",
        date: "March 15, 2027",
      },
      { title: "Individual extension to file", date: "October 15, 2027" },
    ],
  },
  {
    year: "2026",
    taxYear: "2025",
    status: "Previous filing season",
    dates: [
      { title: "Individual filing", date: "April 15, 2026" },
      { title: "S Corporation", date: "March 16, 2026" },
      {
        title: "Partnerships and multi-member LLCs taxed as partnerships",
        date: "March 16, 2026",
      },
      { title: "Individual extension to file", date: "October 15, 2026" },
    ],
  },
];

const documents = [
  { form: "W-2", description: "Wage and Tax Statement" },
  { form: "W-2G", description: "Certain Gambling Winnings" },
  { form: "1098", description: "Mortgage Interest Statement" },
  { form: "1098-T", description: "Tuition Statement" },
  { form: "1099-MISC", description: "Miscellaneous Information" },
  { form: "1099-C", description: "Cancellation of Debt" },
  { form: "1099-NEC", description: "Nonemployee Compensation" },
  { form: "Rental records", description: "Rental income and expense records" },
  {
    form: "1099-B",
    description: "Proceeds from Broker and Barter Exchange Transactions",
  },
  { form: "1099-DIV", description: "Dividends and Distributions" },
  { form: "1099-INT", description: "Interest Income" },
  {
    form: "1099-K",
    description: "Payment card and third-party network payments",
  },
  {
    form: "1099-DA",
    description: "Digital asset proceeds reported to the IRS",
  },
  {
    form: "1099-G",
    description: "Government payments such as unemployment or refunds",
  },
  { form: "1099-R", description: "Retirement plan and annuity distributions" },
  { form: "1099-S", description: "Proceeds from Real Estate Transactions" },
  { form: "SSA-1099", description: "Social Security Benefit Statement" },
  {
    form: "CSA 1099-R",
    description: "Civil service annuity statement, if applicable",
  },
  {
    form: "5498-SA",
    description: "HSA, Archer MSA, or Medicare Advantage MSA information",
  },
];

const intakeForms = [
  {
    title: "Individual Client Intake Form",
    description: "For personal tax preparation.",
    href: "/forms/DPS%20CLIENT%20FORM-FINAL1.pdf",
  },
  {
    title: "Business Client Intake Form",
    description: "For business tax preparation.",
    href: "/forms/DPS%20BUSINESS%20FORM-FINAL1.pdf",
  },
];

const resources = [
  {
    icon: FaSearchDollar,
    title: "Check Your Refund",
    text: "View your federal refund status using the IRS’s official “Where’s My Refund?” tool.",
    href: "https://www.irs.gov/refunds",
  },
  {
    icon: FaMoneyCheckAlt,
    title: "Make an IRS Payment",
    text: "Review secure federal tax payment options, including IRS Direct Pay.",
    href: "https://www.irs.gov/payments",
  },
  {
    icon: FaFileAlt,
    title: "Get a Tax Transcript",
    text: "Request your tax records directly from the IRS.",
    href: "https://www.irs.gov/individuals/get-transcript",
  },
];

function FullFAQ() {
  return (
    <section id="faq" className="section full-faq-section">
      <div className="container">
        <div className="faq-page-hero">
          <p className="eyebrow">Dates &amp; Resources</p>
          <h1>What to Bring &amp; FAQ</h1>
          <p>
            Prepare for your visit, review common questions, and find official
            sources for current tax deadlines and taxpayer tools.
          </p>
        </div>

        <section className="faq-page-group" aria-labelledby="faq-visit-title">
          <h2 id="faq-visit-title">
            <FaClipboardList aria-hidden="true" /> Plan Your Visit
          </h2>
          <div className="faq-page-grid">
            {questions.map(({ icon: Icon, image, title, answer }) => (
              <article className="faq-page-card" key={title}>
                <img src={image} alt="" loading="lazy" />
                <div className="faq-page-card-content">
                  <Icon className="faq-page-icon" aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{answer}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="faq-page-group" aria-labelledby="faq-dates-title">
          <div className="faq-feature-grid faq-deadlines-feature">
            <div className="faq-feature-image">
              <img
                src="/tax-desktop.jpg"
                alt="Tax planning materials"
                loading="lazy"
              />
            </div>
            <div className="faq-feature-content">
              <h2 id="faq-dates-title">
                <FaCalendarAlt aria-hidden="true" /> Tax Deadlines
              </h2>
              {deadlineYears.map(({ year, taxYear, status, dates }) => (
                <div className="faq-deadline-year" key={year}>
                  <h3>
                    {year} deadlines{" "}
                    <span>for {taxYear} calendar-year returns</span>
                    <span className="faq-deadline-status">{status}</span>
                  </h3>
                  <dl className="faq-info-list">
                    {dates.map(({ title, date }) => (
                      <div
                        className="faq-info-row"
                        key={`${year}-${title}`}
                      >
                        <dt>{title}</dt>
                        <dd>{date}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              <p className="faq-date-disclaimer">
                General federal dates for calendar-year filers. LLC deadlines
                depend on tax classification. An extension gives more time to
                file, not to pay. Confirm your deadline and any applicable
                relief with the IRS before relying on these dates.
              </p>
              <a
                className="faq-official-link"
                href="https://www.irs.gov/filing"
                target="_blank"
                rel="noopener noreferrer"
              >
                Confirm dates on IRS.gov
                <FaExternalLinkAlt aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section
          className="faq-page-group"
          aria-labelledby="faq-documents-title"
        >
          <div className="faq-feature-grid faq-feature-grid-reverse">
            <div className="faq-feature-content">
              <h2 id="faq-documents-title">
                <FaFileAlt aria-hidden="true" /> What to Bring
              </h2>
              <p>Bring the documents that apply to your tax situation.</p>

              <div className="faq-intake-forms">
                <h3>Download a Client Intake Form</h3>
                <p>
                  Choose the form that fits your appointment. Print and complete
                  it before your visit.
                </p>

                <div className="faq-intake-form-links">
                  {intakeForms.map(({ title, description, href }) => (
                    <a href={href} download className="faq-intake-form-link" key={href}>
                      <FaDownload aria-hidden="true" />
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                    </a>
                  ))}
                </div>

                <p className="faq-intake-privacy">
                  Completed forms may contain Social Security numbers or bank
                  information. Bring yours to your appointment or return it
                  through the secure CCH iFirm portal. Do not email completed
                  forms or attach them to the public contact or booking form.
                </p>
              </div>

              <dl className="faq-info-list faq-document-list">
                {documents.map(({ form, description }) => (
                  <div className="faq-info-row" key={form}>
                    <dt>{form}</dt>
                    <dd>{description}</dd>
                  </div>
                ))}
              </dl>
              <p className="faq-date-disclaimer">
                Also bring a photo ID, tax identification information,
                applicable business records, prior-year returns, and IRS
                notices. Do not send sensitive documents through the public
                contact form.
              </p>
            </div>
            <div className="faq-feature-image">
              <img
                src="/notary-2.jpg"
                alt="Documents prepared for an appointment"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <section
          className="faq-page-group"
          aria-labelledby="faq-resources-title"
        >
          <h2 id="faq-resources-title">
            <FaGlobe aria-hidden="true" /> Helpful Resources
          </h2>
          <div className="faq-resource-grid">
            {resources.map(({ icon: Icon, title, text, href }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="faq-resource-card"
                key={title}
              >
                <span className="faq-resource-icon">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span>
                  Visit IRS.gov <FaExternalLinkAlt aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <div className="faq-page-contact">
          <div>
            <h2>
              <FaQuestionCircle aria-hidden="true" /> Have another question?
            </h2>
            <p>Contact DPS or book a time to discuss your specific needs.</p>
          </div>
          <div className="faq-page-actions">
            <Link to="/contact">
              <FaEnvelope aria-hidden="true" /> Contact Us
            </Link>
            <a href="tel:+19733272340">
              <FaPhoneAlt aria-hidden="true" /> Call the Office
            </a>
            <Link to="/booking">
              <FaCalendarPlus aria-hidden="true" /> Book Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FullFAQ;
