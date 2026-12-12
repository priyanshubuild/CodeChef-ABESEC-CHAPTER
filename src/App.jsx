import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

import HomePage from './pages/HomePage';
const EventPage = lazy(() => import('./pages/EventPage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));

const CodeClash2024Page = lazy(() => import('./pages/CodeClash2024Page'));
const RustEdPage = lazy(() => import('./pages/RustEdPage'));
const OnceUponACrimePage = lazy(() => import('./pages/OnceUponACrimePage'));
const TError3Page = lazy(() => import('./pages/TError3Page'));
const ByondCodePage = lazy(() => import('./pages/ByondCodePage'));
const HeadNodePage = lazy(() => import('./pages/HeadNodePage'));

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const EventRegistration = lazy(() => import('./pages/EventRegistration'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading page…</div>}><Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route 
        path="/event-registration/:eventId" 
        element={
          <ProtectedRoute>
            <EventRegistration />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />

      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />

        <Route path="/events/codeclash-2024" element={<CodeClash2024Page />} />
        <Route path="/events/rust-ed" element={<RustEdPage />} />
        <Route path="/events/once-upon-a-crime" element={<OnceUponACrimePage />} />
        <Route path="/events/t-error-3" element={<TError3Page />} />
        <Route path="/events/byond-code" element={<ByondCodePage />} />
        <Route path="/events/head-node" element={<HeadNodePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes></Suspense>
  );
}

export default App;
