import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, useAppStore } from './store';
import { useTranslation } from './i18n/translations';
import { ToastContainer } from './components/ui';
import { seedDemoData, seedDemoNotifications } from './utils/seed';
import ParticleBackground from './components/ui/ParticleBackground';

// Pages
import { LoginPage, RegisterPage } from './pages/auth';
import { PatientDashboard } from './pages/dashboard/patient';
import { AdminDashboard, DoctorDashboard } from './pages/dashboard/admin-doctor';
import { HospitalOwnerDashboard, HospitalStaffDashboard } from './pages/hospital';
import { LabOwnerDashboard, LabStaffDashboard } from './pages/lab';
import { SettingsPage } from './pages/settings';
import { ChatPage } from './pages/chat';
import { NotificationsPage } from './pages/notifications';
import { MedicalRecordPage } from './pages/medical-record';
import { FindDoctorPage, MyAppointmentsPage } from './pages/booking';
import { MyPrescriptionsPage, MedicineRemindersPage } from './pages/pharmacy';
import { AdminStatsPage } from './pages/admin-stats';

// ─── PROTECTED ROUTE ─────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, currentUser } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser?.role)) {
    const roleRoutes = {
      patient: '/dashboard', admin: '/admin', doctor: '/doctor',
      hospital_owner: '/hospital/owner', hospital_staff: '/hospital/staff',
      lab_owner: '/lab/owner', lab_staff: '/lab/staff',
    };
    return <Navigate to={roleRoutes[currentUser?.role] || '/dashboard'} replace />;
  }
  return children;
};

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, currentUser } = useAuthStore();
  const { theme, language } = useAppStore();
  const authStore = useAuthStore();

  useEffect(() => {
    seedDemoData(authStore);
    seedDemoNotifications(authStore);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    const routes = {
      patient: '/dashboard', admin: '/admin', doctor: '/doctor',
      hospital_owner: '/hospital/owner', hospital_staff: '/hospital/staff',
      lab_owner: '/lab/owner', lab_staff: '/lab/staff',
    };
    return routes[currentUser?.role] || '/dashboard';
  };

  return (
    <>
      <ParticleBackground />
      <BrowserRouter>
        <div className={`font-body antialiased ${theme === 'dark' ? 'dark' : ''}`}>
          <Routes>
            {/* Public */}
            <Route path="/login" element={isAuthenticated ? <Navigate to={getDefaultRoute()} /> : <LoginPage />} />
            <Route path="/register" element={isAuthenticated ? <Navigate to={getDefaultRoute()} /> : <RegisterPage />} />

            {/* Patient */}
            <Route path="/dashboard/*" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />

            {/* Doctor */}
            <Route path="/doctor/*" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />

            {/* Hospital */}
            <Route path="/hospital/owner/*" element={<ProtectedRoute allowedRoles={['hospital_owner']}><HospitalOwnerDashboard /></ProtectedRoute>} />
            <Route path="/hospital/staff/*" element={<ProtectedRoute allowedRoles={['hospital_staff']}><HospitalStaffDashboard /></ProtectedRoute>} />

            {/* Lab */}
            <Route path="/lab/owner/*" element={<ProtectedRoute allowedRoles={['lab_owner']}><LabOwnerDashboard /></ProtectedRoute>} />
            <Route path="/lab/staff/*" element={<ProtectedRoute allowedRoles={['lab_staff']}><LabStaffDashboard /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

            {/* Shared (all authenticated) */}
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/medical-record" element={<ProtectedRoute allowedRoles={['patient']}><MedicalRecordPage /></ProtectedRoute>} />
            <Route path="/find-doctor" element={<ProtectedRoute allowedRoles={['patient']}><FindDoctorPage /></ProtectedRoute>} />
            <Route path="/my-appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointmentsPage /></ProtectedRoute>} />
            <Route path="/prescriptions" element={<ProtectedRoute allowedRoles={['patient']}><MyPrescriptionsPage /></ProtectedRoute>} />
            <Route path="/reminders" element={<ProtectedRoute allowedRoles={['patient']}><MedicineRemindersPage /></ProtectedRoute>} />
            <Route path="/admin/stats" element={<ProtectedRoute allowedRoles={['admin']}><AdminStatsPage /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
            <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
          </Routes>
          <ToastContainer />
        </div>
      </BrowserRouter>
    </>
  );
}
