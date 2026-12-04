import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBriefcase,
  FaCopy,
  FaEnvelope,
  FaFileInvoiceDollar,
  FaHandsHelping,
  FaHome,
  FaLanguage,
  FaPassport,
  FaStamp,
} from "react-icons/fa";

const services = [
  {
    title: "Tax Preparation",
    description: "Tax Filing Support For Individuals, Families, & Businesses.",
    image: "/tax-prep2.jpg",
    alt: "Tax preparation documents",
    icon: FaFileInvoiceDollar,
    to: "/tax-preparation",
  },
  {
    title: "Notary Public",
    description: "Notarization for Important Personal & Business Documents.",
    image: "/notaary4.jpg",
    alt: "Notary public service",
    icon: FaStamp,
    to: "/notary",
  },
  {
    title: "Translation",
    description: "Multilingual Document Support For Important Paperwork.",
    image: "/transla1.jpg",
    alt: "Translation service",
    icon: FaLanguage,
    to: "/translation",
  },
  {
    title: "Form Preparation Support",
    description: "Help Organizing Forms Using Information you Provide.",
    image: "/transla2.jpg",
    alt: "Document Preparation Support",
    icon: FaPassport,
    to: "/immigration",
  },
  {
    title: "Copy & Fax",
    description: "Convenient In-Office Copying and Faxing.",
    image: "/copy2.jpg",
    alt: "Copy and Fax Services",
    icon: FaCopy,
    to: "/copy-fax",
  },
  {
    title: "Other Services",
    description: "Ask DPS about Additional Services Available At Our Office.",
    image: "/trusted-com1.jpg",
    alt: "Client speaking with a professional",
    icon: FaHandsHelping,
    to: "/other-services",
  },
  {
    title: "Business Services",
    description: "Practical Support For Small-Business Records & Service needs.",
    image: "/pro2.jpg",
    alt: "Business services",
    icon: FaBriefcase,
    to: "/business-services",
  },
  {
    title: "Real Estate",
    description: "Connect with Our Trusted Partner For Buying, Selling, or Renting.",
    image: "/real-estate.jpg",
    alt: "Real estate service",
    icon: FaHome,
    to: "/real-estate-booking",
  },
];

function Services() {
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <div className="services-heading">
          <p className="eyebrow">What we do</p>
          <h2>Services</h2>
          <p className="section-text">
            Practical Support for Individuals, Families, & Small Businesses.
          </p>
        </div>

        <div className="services-grid">
          {services.map(({ title, description, image, alt, icon: Icon, to }) => (
            <Link to={to} className="service-preview-card" key={title}>
              <img
                src={image}
                alt={alt}
                className="service-card-image"
                loading="lazy"
              />
              <div className="service-preview-content">
                <div className="service-card-title">
                  <Icon aria-hidden="true" />
                  <h3>{title}</h3>
                </div>
                <p>{description}</p>
                <span className="service-card-link">
                  Learn more <FaArrowRight aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="services-contact">
          <div>
            <h2>
              <FaEnvelope aria-hidden="true" /> Contact Us
            </h2>
            <p>Not Sure Which Service Fits Your Needs? Reach Out to Our Team.</p>
          </div>
          <Link to="/contact" className="services-contact-button">
            Contact DPS <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Services;
