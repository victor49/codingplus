import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ROUTES } from "@/constants/routes";
import LandingPage from "@/pages/public/LandingPage";
import LoginPage from "@/pages/public/LoginPage";
import SignupPage from "@/pages/public/SignupPage";
import ForgotPasswordPage from "@/pages/public/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/public/ResetPasswordPage";
import DashboardPage from "@/pages/app/DashboardPage";
import { PlaceholderPage } from "@/pages/app/PlaceholderPage";
import NotFoundPage from "@/pages/NotFoundPage";
import DiagnosticsListPage from "@/pages/app/diagnostics/DiagnosticsListPage";
import DiagnosticWizardPage from "@/pages/app/diagnostics/DiagnosticWizardPage";
import DiagnosticDetailPage from "@/pages/app/diagnostics/DiagnosticDetailPage";
import DiagnosticContinuePage from "@/pages/app/diagnostics/DiagnosticContinuePage";
import DiagnosticComparePage from "@/pages/app/diagnostics/DiagnosticComparePage";

export function AppRoutes() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path={ROUTES.landing} element={<LandingPage />} />
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.signup} element={<SignupPage />} />
      <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
      <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />

      {/* Privadas */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to={ROUTES.dashboard} replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        {/* Diagnósticos — motor compartido (filtrado por RLS según rol) */}
        <Route path="diagnosticos" element={<DiagnosticsListPage />} />
        <Route path="diagnosticos/nuevo" element={<DiagnosticWizardPage />} />
        <Route path="diagnosticos/comparar" element={<DiagnosticComparePage />} />
        <Route path="diagnosticos/:id" element={<DiagnosticDetailPage />} />
        <Route path="diagnosticos/:id/wizard" element={<DiagnosticContinuePage />} />

        {/* Admin */}
        <Route
          path="admin/empresas"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <PlaceholderPage title="Empresas" description="Administra todas las empresas registradas." />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/usuarios"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <PlaceholderPage title="Usuarios" description="Administra los usuarios de la plataforma." />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/cuestionarios"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <PlaceholderPage title="Cuestionarios" description="Crea y edita cuestionarios de diagnóstico." />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/diagnosticos"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <DiagnosticsListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/ia"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <PlaceholderPage title="IA" description="Configuración del motor de inteligencia artificial." />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/configuracion"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <PlaceholderPage title="Configuración" description="Ajustes generales de la plataforma." />
            </ProtectedRoute>
          }
        />

        {/* Evaluador */}
        <Route
          path="evaluador/empresas"
          element={
            <ProtectedRoute requiredRoles={["admin", "evaluador"]}>
              <PlaceholderPage title="Empresas asignadas" description="Empresas a tu cargo como evaluador." />
            </ProtectedRoute>
          }
        />
        <Route
          path="evaluador/diagnosticos"
          element={
            <ProtectedRoute requiredRoles={["admin", "evaluador"]}>
              <DiagnosticsListPage />
            </ProtectedRoute>
          }
        />

        {/* Cliente */}
        <Route
          path="cliente/diagnosticos"
          element={
            <ProtectedRoute requiredRoles={["admin", "cliente"]}>
              <DiagnosticsListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="cliente/documentos"
          element={
            <ProtectedRoute requiredRoles={["admin", "cliente"]}>
              <PlaceholderPage title="Documentos" description="Sube y descarga documentos relacionados." />
            </ProtectedRoute>
          }
        />
        <Route
          path="cliente/empresa"
          element={
            <ProtectedRoute requiredRoles={["admin", "cliente"]}>
              <PlaceholderPage title="Mi empresa" description="Información de tu empresa." />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
