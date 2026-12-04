import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Languages from "../components/Languages";
import {
  FaLanguage,
  FaFileAlt,
  FaComments,
  FaGlobeAmericas,
  FaCheckCircle,
  FaHandsHelping,
  FaCalendarCheck,
  FaEnvelope,
} from "react-icons/fa";

function Translation() {
  return (
    <Layout>
      <section className="section translation-page-section">
        <div className="container translation-page">
          <div className="translation-hero-card">
            <div className="translation-text">
              <p className="eyebrow">Our Services</p>
              <h1>Translation Services</h1>
              <p className="section-text">
                DPS Professional Tax Services Provides Translation Support to Help
                Clients Understand, Complete & Submit Important Documents with
                Confidence. We work with Individuals and Families who need clear,
                Professional Language Support for Personal, Business &
                Administrative Paperwork.
              </p>

              <div className="translation-hero-badges">
                <span className="translation-badge">
                  <FaLanguage />
                  Multilingual Support
                </span>
                <span className="translation-badge">
                  <FaComments />
                  Clear Communication
                </span>
                <span className="translation-badge">
                  <FaGlobeAmericas />
                  Community-Focused Service
                </span>
              </div>
            </div>
          </div>

          <div className="translation-image-row">
            <img
              src="/transla2.jpg"
              alt="Translation support services"
              className="translation-page-image"
            />
            <img
              src="/languages304.jpg"
              alt="Multilingual support"
              className="translation-page-image"
            />
            <img
              src="/transla1.jpg"
              alt="Language assistance"
              className="translation-page-image"
            />
          </div>

          <div className="service-content translation-content-card">
            <div className="translation-section-block">
              <div className="translation-block-title">
                <FaFileAlt />
                <h2>What We Help With</h2>
              </div>

              <p>
                We Help Clients who need Support Understanding Written Materials,
                Completing Forms & Communicating Important Information Clearly.
                Our Translation Services are Designed to reduce confusion and make
                the Process Easier for Clients handling Time-Sensitive or
                Important Documents.
              </p>

              <p>
                Whether Someone Needs Help with Personal Records, Business Forms,
                or General Document Support, We focus on making sure information
                is presented Clearly, Respectfully & Professionally.
              </p>
            </div>

            <div className="translation-section-block">
              <div className="translation-block-title">
                <FaLanguage />
                <h2>Types of Translation Support</h2>
              </div>

              <ul className="translation-list">
                <li>
                  <FaCheckCircle />
                  <span>General Document Translation Support</span>
                </li>
                <li>
                  <FaCheckCircle />
                  <span>Help Understanding Forms & Written Paperwork</span>
                </li>
                <li>
                  <FaCheckCircle />
                  <span>Language Assistance For Personal Documents</span>
                </li>
                <li>
                  <FaCheckCircle />
                  <span>Translation Support For Business-Related Materials</span>
                </li>
                <li>
                  <FaCheckCircle />
                  <span>Clear Communication Support For Multilingual Clients</span>
                </li>
                <li>
                  <FaCheckCircle />
                  <span>Help Preparing Documents Before Submission</span>
                </li>
              </ul>
            </div>

            <div className="translation-section-block">
              <div className="translation-block-title">
                <FaGlobeAmericas />
                <h2>We Speak Your Language</h2>
              </div>

              <p>
                We proudly Support Clients from a Wide range of Backgrounds &
                work to make Communication Easier through Multilingual Service.
                Our goal is to help every Client Feel Understood, Respected &
                Confident when handling important Documents & Paperwork.
              </p>
            </div>

            <div className="translation-section-block">
              <div className="translation-block-title">
                <FaHandsHelping />
                <h2>Why Clients Choose DPS</h2>
              </div>

              <p>
                Clients Choose DPS because We Understand How Important Clear
                Communication is when handling Official Paperwork. We provide
                Supportive, Respectful & Detail-Focused Service so Clients Feel
                More Confident Moving Forward.
              </p>
            </div>
          </div>
          <div className="translation-cta">
            <h2>Ready to Get Started?</h2>
            <p>
              Review Pricing, Book A Translation Appointment, or Contact Our Team.
            </p>
            <div className="translation-cta-actions">
              <Link to="/pricing" className="pricing-button pricing-button-outline">
                View Pricing
              </Link>
              <Link to="/booking" state={{ service: "Translation" }} className="pricing-button">
                <FaCalendarCheck aria-hidden="true" /> Book Appointment
              </Link>
              <Link to="/contact" className="pricing-button pricing-button-outline">
                <FaEnvelope aria-hidden="true" /> Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Languages />
    </Layout>
  );
}

export default Translation;
