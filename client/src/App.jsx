import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import SpecialtyDoctorsPage from './pages/Doctors/SpecialtyDoctorsPage';
import DoctorBookingPage from './pages/Doctors/DoctorBookingPage';
// Layouts
import PublicLayout   from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public pages
import HomePage    from './pages/Home/HomePage';
import LoginPage   from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';

// Dashboard pages (lazy – placeholders until Phase 2+)
import DashboardHome from './pages/Dashboard/DashboardHome';
import PatientAppointments from './pages/Dashboard/PatientAppointments';
import DoctorAppointments from './pages/Dashboard/DoctorAppointments';

// Protected route wrapper
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* ── Public routes ── */}
      <Route element={<PublicLayout />}>
        <Route path="/"         element={<HomePage />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/specialties/:specialty" element={<SpecialtyDoctorsPage />} />\n        <Route path="/doctors" element={<SpecialtyDoctorsPage />} />
        <Route path="/doctors/:id" element={<DoctorBookingPage />} />
      </Route>

      {/* ── Protected dashboard routes ── */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<DashboardHome />} />
        <Route path="patients"     element={<div className="card">Patients – Phase 4</div>} />
        <Route path="doctors"      element={<div className="card">Doctors – Phase 4</div>} />
        <Route
  path="appointments"
  element={
    user?.role === 'doctor' ? (
      <DoctorAppointments />
    ) : user?.role === 'patient' ? (
      <PatientAppointments />
    ) : (
      <div className="card">
        Appointments are not available for this role.
      </div>
    )
  }
/>

        <Route path="opd"          element={<div className="card">OPD – Phase 4</div>} />
        <Route path="ipd"          element={<div className="card">IPD – Phase 4</div>} />
        <Route path="billing"      element={<div className="card">Billing – Phase 5</div>} />
        <Route path="pharmacy"     element={<div className="card">Pharmacy – Phase 6</div>} />
        <Route path="lab"          element={<div className="card">Laboratory – Phase 6</div>} />
        <Route path="admin"        element={<ProtectedRoute roles={['admin']}><div className="card">Admin – Phase 7</div></ProtectedRoute>} />
      </Route>

      {/* ── Fallback ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
