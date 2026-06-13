import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { ToastProvider } from './components/ToastProvider';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventFormPage } from './pages/EventFormPage';
import { ParticipantsPage } from './pages/ParticipantsPage';
import { ParticipantDetailPage } from './pages/ParticipantDetailPage';
import { ParticipantFormPage } from './pages/ParticipantFormPage';
import { RegistrationPage } from './pages/RegistrationPage';
import { MyEventsPage } from './pages/MyEventsPage';
import { ProfilePage } from './pages/ProfilePage';

function AppRoutes() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/events" replace /> : <LoginPage />} />

      <Route path="/events" element={<ProtectedRoute><EventsPage /></ProtectedRoute>} />
      <Route path="/events/:id" element={<ProtectedRoute><EventDetailPage /></ProtectedRoute>} />
      <Route path="/events/new" element={<ProtectedRoute requiredRole="ADMIN"><EventFormPage /></ProtectedRoute>} />
      <Route path="/events/:id/edit" element={<ProtectedRoute requiredRole="ADMIN"><EventFormPage /></ProtectedRoute>} />

      <Route path="/participants" element={<ProtectedRoute><ParticipantsPage /></ProtectedRoute>} />
      <Route path="/participants/:id" element={<ProtectedRoute><ParticipantDetailPage /></ProtectedRoute>} />
      <Route path="/participants/new" element={<ProtectedRoute requiredRole="ADMIN"><ParticipantFormPage /></ProtectedRoute>} />
      <Route path="/participants/:id/edit" element={<ProtectedRoute requiredRole="ADMIN"><ParticipantFormPage /></ProtectedRoute>} />

      <Route path="/registrations" element={<ProtectedRoute requiredRole="ADMIN"><RegistrationPage /></ProtectedRoute>} />
      <Route path="/my-events" element={<ProtectedRoute><MyEventsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/events" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
