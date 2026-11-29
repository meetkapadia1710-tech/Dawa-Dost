import { useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { PwaProvider } from './context/PwaContext';
import { DueReminderWatcher } from './components/DueReminderWatcher';
import { hasSavedDemoProfile } from './lib/storage';
import { AddReminderMethodPage } from './pages/AddReminderMethodPage';
import { AddReminderReviewPage } from './pages/AddReminderReviewPage';
import { AddReminderTypePage } from './pages/AddReminderTypePage';
import { AddReminderVoicePage } from './pages/AddReminderVoicePage';
import { CaregiverSetupPage } from './pages/CaregiverSetupPage';
import { FamilyCaregiverPage } from './pages/FamilyCaregiverPage';
import { HistoryPage } from './pages/HistoryPage';
import { ReminderDuePage } from './pages/ReminderDuePage';
import { ReminderSavedPage } from './pages/ReminderSavedPage';
import { RemindersListPage } from './pages/RemindersListPage';
import { RemindLaterPage } from './pages/RemindLaterPage';
import { ScreenPlaceholder } from './pages/ScreenPlaceholder';
import { SettingsPrivacyPage } from './pages/SettingsPrivacyPage';
import { TakenResponsePage } from './pages/TakenResponsePage';
import { TodayPage } from './pages/TodayPage';
import { WelcomeLanguagePage } from './pages/WelcomeLanguagePage';
import { ROUTES, SCREENS } from './routes/screens';

function renderScreenElement(screenId: (typeof SCREENS)[number]['id']) {
  switch (screenId) {
    case 'welcome-language':
      return <WelcomeLanguagePage />;
    case 'caregiver-setup':
      return <CaregiverSetupPage />;
    case 'today-dashboard':
      return <TodayPage />;
    case 'add-reminder-method':
      return <AddReminderMethodPage />;
    case 'add-reminder-voice':
      return <AddReminderVoicePage />;
    case 'add-reminder-review':
      return <AddReminderReviewPage />;
    case 'reminder-saved':
      return <ReminderSavedPage />;
    case 'reminder-due':
      return <ReminderDuePage />;
    case 'taken-response':
      return <TakenResponsePage />;
    case 'remind-me-later':
      return <RemindLaterPage />;
    case 'family-caregiver-view':
      return <FamilyCaregiverPage />;
    case 'reminders-list':
      return <RemindersListPage />;
    case 'settings-privacy':
      return <SettingsPrivacyPage />;
    default:
      return <ScreenPlaceholder screenId={screenId} />;
  }
}

function SpeechRouteCleanup() {
  const location = useLocation();
  const { stopSpeaking, clearSpeechStatus } = useAppState();
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    const prevPath = prevPathRef.current;
    const nextPath = location.pathname;
    if (prevPath === nextPath) return;
    prevPathRef.current = nextPath;

    // Preserve speech intentionally started by "Try demo reminder now" on Today -> Reminder due.
    if (prevPath === ROUTES.today && nextPath === ROUTES.reminderDue) {
      return;
    }

    stopSpeaking();
    clearSpeechStatus();
  }, [clearSpeechStatus, location.pathname, stopSpeaking]);

  return null;
}

function StartupRedirect() {
  const { state } = useAppState();
  return (
    <Navigate
      to={hasSavedDemoProfile(state) ? ROUTES.today : ROUTES.welcome}
      replace
    />
  );
}

function getRouterBasename(): string | undefined {
  const baseUrl = import.meta.env.BASE_URL || '/';
  if (baseUrl === '/' || baseUrl === './') {
    return undefined;
  }
  return baseUrl.replace(/\/+$/, '') || undefined;
}

export function App() {
  return (
    <AppStateProvider>
      <PwaProvider>
        <BrowserRouter basename={getRouterBasename()}>
          <SpeechRouteCleanup />
          <DueReminderWatcher />
          <Routes>
            <Route path="/" element={<StartupRedirect />} />
            <Route path={ROUTES.addType} element={<AddReminderTypePage />} />
            <Route path={ROUTES.history} element={<HistoryPage />} />
            {SCREENS.map((screen) => (
              <Route
                key={screen.id}
                path={screen.path}
                element={renderScreenElement(screen.id)}
              />
            ))}
            <Route path="*" element={<StartupRedirect />} />
          </Routes>
        </BrowserRouter>
      </PwaProvider>
    </AppStateProvider>
  );
}

export default App;
