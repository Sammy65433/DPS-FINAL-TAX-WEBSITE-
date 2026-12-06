import { Link } from "react-router-dom";

function Section({ title, children }) {
  return (
    <div className="legal-section">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function FullPrivacy() {
  return (
    <section className="section legal-page" id="privacy">
      <div className="container legal-container">
        <p className="eyebrow">Legal</p>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: December 2025</p>

        <Section title="Who We Are">
          <p>
            DPS Professional Tax Services (&quot;DPS,&quot; &quot;we,&quot; &quot;us,&quot; or
            &quot;our&quot;) is a tax preparation and business services firm located at
            1811 Springfield Ave, Maplewood, NJ 07040. You can reach us at
            (973) 327-2340 or DpsTax1@gmail.com. This Privacy Policy explains what
            information we collect, how we use it, and the choices you have.
          </p>
        </Section>

        <Section title="Information We Collect">
          <p>We collect information you give us directly, including:</p>
          <ul>
            <li>Contact details — name, email address, phone number, and mailing address</li>
            <li>Appointment and service information — dates, services requested, and notes</li>
            <li>Documents and tax information you upload through our client portal or provide in person</li>
            <li>Communications — emails, text messages, and notes from calls or visits</li>
            <li>Payment-related information processed by our third-party payment providers</li>
          </ul>
        </Section>

        <Section title="How We Use Your Information">
          <p>We use the information we collect to:</p>
          <ul>
            <li>Schedule, confirm, and remind you about appointments</li>
            <li>Prepare and deliver tax and business services you request</li>
            <li>Respond to your questions and provide customer support</li>
            <li>Send service-related notifications by email, phone, or SMS</li>
            <li>Meet legal, tax, and regulatory obligations</li>
          </ul>
        </Section>

        <Section title="SMS / Text Message Program">
          <p>
            If you provide your mobile phone number, you consent to receive text
            messages from DPS related to appointments, services, and account
            notifications. Message frequency varies. Message and data rates may
            apply. Reply STOP to opt out at any time, or HELP for assistance.
            Carriers are not liable for delayed or undelivered messages.
          </p>
          <p>
            <strong>
              We do not sell or share your SMS opt-in data or personal information
              with third parties for marketing purposes.
            </strong>
          </p>
        </Section>

        <Section title="How We Share Information">
          <p>
            We do not sell your personal information. We share it only with
            service providers who help us operate (such as scheduling, email,
            SMS, and payment processors), when required by law, or to protect
            our rights and clients.
          </p>
        </Section>

        <Section title="Data Retention & Security">
          <p>
            We keep client records for as long as needed to provide services and
            meet tax/legal retention requirements. We use reasonable safeguards
            to protect your information, though no system is completely secure.
          </p>
        </Section>

        <Section title="Your Choices">
          <p>
            You may update your contact information, request access to or
            correction of your records, or opt out of non-essential messages by
            contacting us at (973) 327-2340 or DpsTax1@gmail.com.
          </p>
        </Section>

        <Section title="Contact Us">
          <p>
            DPS Professional Tax Services
            <br />
            1811 Springfield Ave, Maplewood, NJ 07040
            <br />
            (973) 327-2340 · DpsTax1@gmail.com
          </p>
          <p>
            See also our <Link to="/terms">Terms &amp; Conditions</Link>.
          </p>
        </Section>
      </div>
    </section>
  );
}

export function FullTerms() {
  return (
    <section className="section legal-page" id="terms">
      <div className="container legal-container">
        <p className="eyebrow">Legal</p>
        <h1>Terms &amp; Conditions</h1>
        <p className="legal-updated">Last updated: December 2025</p>

        <Section title="Agreement">
          <p>
            These Terms &amp; Conditions govern your use of the DPS Professional
            Tax Services website and services. By using our site or services, you
            agree to these terms. If you do not agree, please do not use them.
          </p>
        </Section>

        <Section title="Our Services">
          <p>
            DPS Professional Tax Services provides tax preparation, notary,
            translation, insurance, and related business services. Services are
            provided subject to engagement agreements, availability, and
            applicable law.
          </p>
        </Section>

        <Section title="SMS Terms">
          <p>
            By providing your mobile number to DPS Professional Tax Services —
            through our website forms, intake paperwork, or verbally when
            scheduling — you agree to receive SMS messages related to
            appointments, services, and account notifications.
          </p>
          <ul>
            <li>Message frequency varies based on your appointments and requests.</li>
            <li>Message and data rates may apply.</li>
            <li>Reply STOP to any message to opt out at any time.</li>
            <li>Reply HELP for help, or contact us at (973) 327-2340.</li>
            <li>Carriers are not liable for delayed or undelivered messages.</li>
            <li>
              We do not sell or share your SMS opt-in data or personal
              information with third parties for marketing purposes.
            </li>
          </ul>
        </Section>

        <Section title="Appointments & Cancellations">
          <p>
            Appointment times are subject to availability. Please notify us as
            soon as possible if you need to reschedule or cancel.
          </p>
        </Section>

        <Section title="Limitation of Liability">
          <p>
            To the fullest extent permitted by law, DPS is not liable for
            indirect or consequential damages arising from use of our website or
            services. Nothing on this site constitutes tax, legal, or financial
            advice.
          </p>
        </Section>

        <Section title="Changes to These Terms">
          <p>
            We may update these terms from time to time. Continued use of our
            site or services after changes constitutes acceptance.
          </p>
        </Section>

        <Section title="Contact Us">
          <p>
            DPS Professional Tax Services
            <br />
            1811 Springfield Ave, Maplewood, NJ 07040
            <br />
            (973) 327-2340 · DpsTax1@gmail.com
          </p>
          <p>
            See also our <Link to="/privacy">Privacy Policy</Link>.
          </p>
        </Section>
      </div>
    </section>
  );
}
