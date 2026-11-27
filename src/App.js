
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Main Pages
import ServicePage from "./pages/ServicePage";
import LoginPage from "./pages/LoginPage";
import WelcomePage from "./pages/WelcomePage";
import Dashboard from "./pages/Dashboard";
import Ashboard from "./pages/Ashboard/Ashboard";

// Authentication and route protection
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./routes/AdminRoutes";

// Registration
import RegistrationWizard from "./pages/Registration/RegistrationWizardd";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

// Domain
import AddDomainPage from "./pages/AddDomainPage";
import ExistingDomain from "./pages/ExistingDomain";
import DomainSearch from "./pages/DomainSearch";
import DomainSelect from "./pages/DomainSelect";
import AddDomainPages from "./pages/AddDomain/AddDomainPages";

// Billing
import Billing from "./pages/Billing";
import AllInvoices from "./pages/billing/AllInvoices";
import PaymentHistory from "./pages/billing/PaymentHistory";
import PendingPayments from "./pages/billing/PendingPayments";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";

// Tickets and Support
import TicketRoutes from "./routes/TicketRoutes";
import ChatBot from "./components/ChatBot";

// Settings
import General from "./pages/settings/General";
import Security from "./pages/settings/Security";
import Notifications from "./pages/settings/Notifications";
import SettingsHeader from "./pages/settings/SettingsHeeader";
import ThemeToggle from "./components/ThemeToggle";

// Legal
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndConditions from "./pages/TermsAndConditions";

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<ServicePage />} />
      <Route path="/pricing" element={<ServicePage />} />
      <Route path="/services" element={<ServicePage />} />

      {/* Authentication */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationWizard />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/welcome" element={<WelcomePage />} />

      {/* Customer Dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Domains */}
        <Route path="/add-domain" element={<AddDomainPage />} />
        <Route path="/existing-domain" element={<ExistingDomain />} />
        <Route path="/domain/search" element={<DomainSearch />} />
        <Route path="/domain/select" element={<DomainSelect />} />
        <Route
          path="/dashboard/add-domain"
          element={<AddDomainPages />}
        />

        {/* Billing and Payments */}
        <Route path="/billing" element={<Billing />} />
        <Route path="/domain/billing" element={<Billing />} />
        <Route path="/billing/invoices" element={<AllInvoices />} />
        <Route path="/billing/payment-history" element={<PaymentHistory />} />
        <Route path="/billing/pending" element={<PendingPayments />} />

        <Route
          path="/payment-success/:paymentId"
          element={<PaymentSuccessPage />}
        />

        {/* Support */}
        <Route path="/tickets/*" element={<TicketRoutes />} />
        <Route path="/chatbot/support" element={<ChatBot />} />

        {/* Settings */}
        <Route path="/settings/header" element={<SettingsHeader />} />
        <Route path="/settings/general" element={<General />} />
        <Route path="/settings/security" element={<Security />} />
        <Route path="/settings/notifications" element={<Notifications />} />
        <Route path="/components/themeTtoggle" element={<ThemeToggle />} />
      </Route>

      {/* Owner-only Admin Dashboard */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<Ashboard />} />
        <Route path="/ashboard" element={<Ashboard />} />
      </Route>

      {/* Legal Pages */}
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-and-conditions" element={<TermsAndConditions />} />

      {/* Unknown URLs */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
