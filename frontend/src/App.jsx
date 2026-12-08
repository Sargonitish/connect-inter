import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";
import { ClientLayout, CompanyLayout } from "./layouts/PortalLayout";
import { ProtectedRoute, RoleRoute } from "./routes/RouteGuards";
import { ForbiddenPage, NotFoundPage, UnauthorizedPage } from "./pages/auth/ErrorPages";
import { ClientLoginPage, CompanyLoginPage, PortalSelectLoginPage } from "./pages/auth/LoginPages";
import LandingPage from "./pages/public/LandingPage";
import RequestQuotePage from "./pages/public/RequestQuotePage";
import ClientDashboardPage from "./pages/client/ClientDashboardPage";
import ClientServicesPage from "./pages/client/ClientServicesPage";
import ClientRequestsPage from "./pages/client/ClientRequestsPage";
import ClientRequestDetailPage from "./pages/client/ClientRequestDetailPage";
import ClientNotificationsPage from "./pages/client/ClientNotificationsPage";
import ClientProfilePage from "./pages/client/ClientProfilePage";
import CompanyDashboardPage from "./pages/company/CompanyDashboardPage";
import CompanyRequestsPage from "./pages/company/CompanyRequestsPage";
import CompanyRequestDetailPage from "./pages/company/CompanyRequestDetailPage";
import CompanyClientsPage from "./pages/company/CompanyClientsPage";
import CompanyClientDetailPage from "./pages/company/CompanyClientDetailPage";
import CompanyServicesPage from "./pages/company/CompanyServicesPage";
import CompanyQuotesPage from "./pages/company/CompanyQuotesPage";
import CompanyReportsPage from "./pages/company/CompanyReportsPage";
import CompanyAccountPage from "./pages/company/CompanyAccountPage";
import ComponentShowcasePage from "./pages/dev/ComponentShowcasePage";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/request-quote" element={<RequestQuotePage />} />
            </Route>

            <Route element={<AuthLayout />}>
              <Route path="/login" element={<PortalSelectLoginPage />} />
              <Route path="/client/login" element={<ClientLoginPage />} />
              <Route path="/company/login" element={<CompanyLoginPage />} />
            </Route>

            <Route element={<ProtectedRoute loginPath="/client/login" />}>
              <Route element={<RoleRoute allowedRoles={["client"]} />}>
                <Route element={<ClientLayout />}>
                  <Route path="/client/dashboard" element={<ClientDashboardPage />} />
                  <Route path="/client/services" element={<ClientServicesPage />} />
                  <Route path="/client/requests" element={<ClientRequestsPage />} />
                  <Route path="/client/requests/:id" element={<ClientRequestDetailPage />} />
                  <Route path="/client/notifications" element={<ClientNotificationsPage />} />
                  <Route path="/client/profile" element={<ClientProfilePage />} />
                </Route>
              </Route>
            </Route>

            <Route element={<ProtectedRoute loginPath="/company/login" />}>
              <Route
                element={
                  <RoleRoute allowedRoles={["company_staff", "company_manager", "super_admin"]} />
                }
              >
                <Route element={<CompanyLayout />}>
                  <Route path="/company/dashboard" element={<CompanyDashboardPage />} />
                  <Route path="/company/requests" element={<CompanyRequestsPage />} />
                  <Route path="/company/requests/:id" element={<CompanyRequestDetailPage />} />
                  <Route path="/company/clients" element={<CompanyClientsPage />} />
                  <Route path="/company/clients/:id" element={<CompanyClientDetailPage />} />
                  <Route path="/company/services" element={<CompanyServicesPage />} />
                  <Route path="/company/quotes" element={<CompanyQuotesPage />} />
                  <Route path="/company/reports" element={<CompanyReportsPage />} />
                  <Route path="/company/notifications" element={<ClientNotificationsPage />} />
                  <Route path="/company/account" element={<CompanyAccountPage />} />
                </Route>
              </Route>
            </Route>

            {import.meta.env.DEV && (
              <Route path="/dev/showcase" element={<ComponentShowcasePage />} />
            )}

            <Route path="/401" element={<UnauthorizedPage />} />
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
