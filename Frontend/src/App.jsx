import { Routes, Route, Navigate } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import DPSChatWidget from "./components/DPSChatWidget";
import ErrorBoundary from "./components/ErrorBoundary";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import ServicesPage from "./pages/ServicesPage";
import TaxPrep from "./pages/TaxPrep";
import Notary from "./pages/Notary";
import InsuranceServices from "./pages/InsuranceServices";
import CopyFax from "./pages/CopyFax";
import Immigration from "./pages/Immigration";
import Translation from "./pages/Translation";
import AdminPage from "./pages/AdminPage";
import BookingPage from "./pages/BookingPage";
import RealEstateBookingPage from "./pages/RealEstateBookingPage";
import PurposePage from "./pages/PurposePage";
import FAQPage from "./pages/FAQPage";
import MomentsPage from "./pages/MomentsPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import TaxpayerResourcesPage from "./pages/TaxpayerResourcesPage";
import ClientFeedbackPage from "./pages/ClientFeedbackPage";
import BusinessServicesPage from "./pages/BusinessServicesPage";
import PaymentsPage from "./pages/PaymentsPage";
import ManageAppointment from "./pages/ManageAppointment";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import ClientLogin from "./pages/ClientLogin";
import ClientPortal from "./pages/ClientPortal";
import ClientLink from "./pages/ClientLink";
import ClientSignup from "./pages/ClientSignup";
import ClientConfirm from "./pages/ClientConfirm";
import ClientForgot from "./pages/ClientForgot";
import ClientReset from "./pages/ClientReset";
import LoginChoice from "./pages/LoginChoice";




function App() {
  return (
    <>
      <ScrollToTop />
      <ErrorBoundary>
        <Routes>
        <Route path="/client-login" element={<ClientLogin />} />
        <Route path="/client-portal" element={<ClientPortal />} />
        <Route path="/client-link" element={<ClientLink />} />
        <Route path="/client-signup" element={<ClientSignup />} />
        <Route path="/client-confirm" element={<ClientConfirm />} />
        <Route path="/client-forgot" element={<ClientForgot />} />
        <Route path="/client-reset" element={<ClientReset />} />
        <Route path="/login" element={<LoginChoice />} />

        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/tax-preparation" element={<TaxPrep />} />
        <Route path="/notary" element={<Notary />} />
        <Route path="/other-services" element={<InsuranceServices />} />
        <Route
          path="/insurance-services"
          element={<Navigate to="/other-services" replace />}
        />
        <Route path="/copy-fax" element={<CopyFax />} />
        <Route path="/immigration" element={<Immigration />} />
        <Route path="/translation" element={<Translation />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route
          path="/real-estate-booking"
          element={<RealEstateBookingPage />}
        />
        <Route path="/purpose" element={<PurposePage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/moments" element={<MomentsPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="/taxpayer-resources"
          element={<TaxpayerResourcesPage />}
        />
        <Route path="/client-feedback" element={<ClientFeedbackPage />} />
        <Route
          path="/business-services"
          element={<BusinessServicesPage />}
        />
        <Route path="/pricing" element={<PaymentsPage />} />
        <Route
          path="/payments"
          element={<Navigate to="/pricing" replace />}
        />
        <Route
          path="/manage-appointment"
          element={<ManageAppointment />}
        />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
      </Routes>
      </ErrorBoundary>
      <DPSChatWidget />
    </>
  );
}

export default App;
