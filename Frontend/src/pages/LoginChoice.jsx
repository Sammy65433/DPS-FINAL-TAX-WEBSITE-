import { Link } from "react-router-dom";
import { FaUser, FaUserShield } from "react-icons/fa";
import Layout from "../components/Layout";

export default function LoginChoice() {
  return (
    <Layout>
      <main className="login-choice">
        <p className="eyebrow">DPS Account Access</p>
        <h1>Log In</h1>
        <p>Choose how you access DPS.</p>

        <div className="login-choice-options">
          <Link to="/client-login" className="login-choice-card">
            <span className="login-choice-icon">
              <FaUser aria-hidden="true" />
            </span>
            <strong>Client Access</strong>
            <span>
              Sign in to your DPS client portal to book appointments, upload
              documents, and track your tax records.
            </span>
          </Link>

          <a
            href="https://www.dps-crm.com/login"
            className="login-choice-card"
          >
            <span className="login-choice-icon">
              <FaUserShield aria-hidden="true" />
            </span>
            <strong>Staff Access</strong>
            <span>
              Open the separate DPS staff CRM to manage contacts, bookings,
              messages, and campaigns.
            </span>
          </a>
        </div>
      </main>
    </Layout>
  );
}
