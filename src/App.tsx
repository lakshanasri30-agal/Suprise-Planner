import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { MobileNav } from './components/MobileNav';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CreateSurprisePage } from './pages/CreateSurprisePage';
import { PlansComparisonPage } from './pages/PlansComparisonPage';
import { LocationRecommendationsPage } from './pages/LocationRecommendationsPage';
import { EventDashboardPage } from './pages/EventDashboardPage';
import { EventsListPage } from './pages/EventsListPage';
import { GuestsPage } from './pages/GuestsPage';
import { BudgetPage } from './pages/BudgetPage';
import { SavedIdeasPage } from './pages/SavedIdeasPage';
import { MemoryCapsulePage } from './pages/MemoryCapsulePage';
import { SettingsPage } from './pages/SettingsPage';
import { GuestRsvpPage } from './pages/GuestRsvpPage';
import { getActiveEvent, getCurrentUser, loginWithDemo } from './services/storage';
import { FloatingAIChat } from './components/FloatingAIChat';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const user = getCurrentUser();
  const location = useLocation();
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const activeEvent = getActiveEvent();

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col lg:flex-row font-sans text-[#111827]">
      {/* Desktop Sidebar */}
      <Sidebar activeEventTitle={activeEvent?.title} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <Navbar
          title={
            location.pathname.startsWith('/event/')
              ? activeEvent?.title
              : location.pathname === '/create'
              ? 'Plan a Surprise'
              : location.pathname === '/guests'
              ? 'Guest Management'
              : location.pathname === '/budget'
              ? 'Budget Optimizer'
              : location.pathname === '/ideas'
              ? 'Saved Ideas'
              : location.pathname === '/memory'
              ? 'Memory Capsules'
              : 'Surprise Planner'
          }
          onOpenVoice={activeEvent ? () => setIsVoiceOpen(true) : undefined}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>

        {/* Global Floating AI Chat & Voice Assistant for active surprise */}
        {activeEvent && <FloatingAIChat event={activeEvent} />}

        {/* Global Voice Assistant Modal launched via Navbar or shortcuts */}
        {activeEvent && (
          <VoiceAssistantModal
            isOpen={isVoiceOpen}
            onClose={() => setIsVoiceOpen(false)}
            event={activeEvent}
          />
        )}

        {/* Mobile Bottom Navigation */}
        <MobileNav />
      </div>
    </div>
  );
};

export default function App() {
  // Ensure default demo user exists if accessing for the first time
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      loginWithDemo();
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/guest-rsvp/:code" element={<GuestRsvpPage />} />

        {/* Authenticated Routes wrapped in AppLayout */}
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <DashboardPage />
            </AppLayout>
          }
        />
        <Route
          path="/events"
          element={
            <AppLayout>
              <EventsListPage />
            </AppLayout>
          }
        />
        <Route
          path="/create"
          element={
            <AppLayout>
              <CreateSurprisePage />
            </AppLayout>
          }
        />
        <Route
          path="/event/:eventId"
          element={
            <AppLayout>
              <EventDashboardPage />
            </AppLayout>
          }
        />
        <Route
          path="/event/:eventId/plans"
          element={
            <AppLayout>
              <PlansComparisonPage />
            </AppLayout>
          }
        />
        <Route
          path="/event/:eventId/recommendations"
          element={
            <AppLayout>
              <LocationRecommendationsPage />
            </AppLayout>
          }
        />
        <Route
          path="/guests"
          element={
            <AppLayout>
              <GuestsPage />
            </AppLayout>
          }
        />
        <Route
          path="/budget"
          element={
            <AppLayout>
              <BudgetPage />
            </AppLayout>
          }
        />
        <Route
          path="/ideas"
          element={
            <AppLayout>
              <SavedIdeasPage />
            </AppLayout>
          }
        />
        <Route
          path="/memory"
          element={
            <AppLayout>
              <MemoryCapsulePage />
            </AppLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <AppLayout>
              <SettingsPage />
            </AppLayout>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
