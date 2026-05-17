import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout }  from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LoginPage }          from '@/pages/auth/LoginPage';
import { SignupPage }          from '@/pages/auth/SignupPage';
import { ForgotPasswordPage }  from '@/pages/auth/ForgotPasswordPage';
import { Toaster } from 'react-hot-toast';
import { DashboardPage } from '@/pages/DashboardPage';
import { KanbanPage }    from '@/pages/KanbanPage';
import { TeamPage }      from '@/pages/TeamPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { PromptsPage }   from './pages/PromptsPage';
import { SettingsPage }  from '@/pages/SettingsPage';

export default function App() {
  return (
    <>
    {/* Global toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1A1D24',
            color: '#E5D3B3',
            border: '1px solid rgba(198,161,91,0.2)',
            borderRadius: '14px',
            padding: '12px 16px',
            fontSize: '13px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#6E7A5A', secondary: '#1A1D24' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#1A1D24' } },
        }}
      />

    <Routes>
      {/* Root redirect */}
      <Route index element={<Navigate to="/login" replace />} />

      {/* Auth routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/signup"          element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Protected app routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
        <Route path="/dashboard">
            <Route index     element={<DashboardPage />} />
            <Route path="kanban"          element={<KanbanPage />} />
            <Route path="team"            element={<TeamPage />} />
            <Route path="analytics"       element={<AnalyticsPage />} />
            <Route path="prompts"         element={<PromptsPage />} />
            <Route path="settings"        element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </>
  );
}
