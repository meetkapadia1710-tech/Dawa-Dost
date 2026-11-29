import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  findDueOccurrencesForDate,
  getLocalDateKey,
  getMinutesOfDay,
} from '../lib/dueMonitor';
import {
  getNotificationPermission,
  showPrivacyPreservingNotification,
} from '../lib/notifications';
import { ROUTES } from '../routes/screens';

const AUTO_ALERT_ROUTES = new Set<string>([
  ROUTES.today,
  ROUTES.reminders,
  ROUTES.history,
  ROUTES.family,
  ROUTES.settings,
]);

const CHECK_INTERVAL_MS = 5000;
const DISPATCH_DEBOUNCE_MS = 3000;

type CheckTriggerSource = 'mount' | 'resume' | 'interval';

/**
 * Synchronizes occurrence lifecycle (`Upcoming -> Due -> Taken / Remind me later`, and
 * prior-day unanswered `No response yet`) when Dawa Dost opens, becomes active, or crosses
 * a local minute boundary.
 *
 * - On app open, refresh, focus, or returning active: finds due occurrences for today and
 *   surfaces them on Today without automatically hijacking multiple due screens or marking them missed.
 * - During active viewing: if a single occurrence crosses into Due at the live minute with no
 *   other competing due items, opens Reminder due once per occurrence alert key.
 */
export function DueReminderWatcher() {
  const {
    state,
    stopSpeaking,
    markOccurrenceAlerted,
    syncScheduleOccurrences,
  } = useAppState();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const lastCheckedRef = useRef<{
    dateKey: string;
    minutes: number;
  }>({
    dateKey: getLocalDateKey(),
    minutes: getMinutesOfDay(),
  });
  const recentDispatchesRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (
      state.reminders.length === 0 &&
      state.alertedOccurrences.length === 0
    ) {
      recentDispatchesRef.current.clear();
    }
  }, [state.alertedOccurrences.length, state.reminders.length]);

  const checkDueOccurrences = useCallback(
    (source: CheckTriggerSource) => {
      const now = new Date();
      const currentDateKey = getLocalDateKey(now);
      const currentMinutes = getMinutesOfDay(now);

      syncScheduleOccurrences({ now });

      const prevDateKey = lastCheckedRef.current.dateKey;
      const prevMinutes =
        prevDateKey === currentDateKey ? lastCheckedRef.current.minutes : -1;

      lastCheckedRef.current = {
        dateKey: currentDateKey,
        minutes: currentMinutes,
      };

      const dueToday = findDueOccurrencesForDate(
        state.reminders,
        state.occurrences,
        now,
      );

      if (dueToday.length === 0 || !AUTO_ALERT_ROUTES.has(location.pathname)) {
        return;
      }

      const alertedSet = new Set(state.alertedOccurrences);
      const notificationsReady =
        state.preferences.notificationsEnabled &&
        getNotificationPermission() === 'granted';

      // Notify safely when un-alerted items become due while active, keeping at most one notification per key.
      const newlyAlertable = dueToday.filter(
        (match) => !alertedSet.has(match.occurrenceKey),
      );

      if (
        source === 'interval' &&
        dueToday.length === 1 &&
        newlyAlertable.length === 1
      ) {
        const singleMatch = newlyAlertable[0];
        const crossedWhileOpen =
          singleMatch.dueMinutes > prevMinutes &&
          singleMatch.dueMinutes <= currentMinutes;

        if (crossedWhileOpen) {
          const nowEpoch = Date.now();
          const lastDispatchedAt = recentDispatchesRef.current.get(
            singleMatch.occurrenceKey,
          );
          if (
            typeof lastDispatchedAt !== 'number' ||
            nowEpoch - lastDispatchedAt >= DISPATCH_DEBOUNCE_MS
          ) {
            recentDispatchesRef.current.set(
              singleMatch.occurrenceKey,
              nowEpoch,
            );
            markOccurrenceAlerted(singleMatch.occurrenceKey);
            stopSpeaking();

            if (notificationsReady) {
              showPrivacyPreservingNotification({
                body: t.notifications.dueBody,
                tag: singleMatch.occurrenceKey,
              });
            }

            navigate(
              `${ROUTES.reminderDue}?occurrenceId=${encodeURIComponent(singleMatch.occurrence.id)}&id=${encodeURIComponent(singleMatch.reminder.id)}`,
              {
                state: {
                  occurrenceId: singleMatch.occurrence.id,
                  reminderId: singleMatch.reminder.id,
                },
              },
            );
            return;
          }
        }
      }

      // On open, resume, or when multiple reminders are due together: do NOT open several
      // screens automatically — leave them listed on Today so the user picks which to open.
      if (notificationsReady && newlyAlertable.length > 0 && source !== 'mount') {
        const target = newlyAlertable[0];
        markOccurrenceAlerted(target.occurrenceKey);
        showPrivacyPreservingNotification({
          body: t.notifications.dueBody,
          tag: target.occurrenceKey,
        });
      }
    },
    [
      location.pathname,
      markOccurrenceAlerted,
      navigate,
      state.alertedOccurrences,
      state.occurrences,
      state.preferences.notificationsEnabled,
      state.reminders,
      stopSpeaking,
      syncScheduleOccurrences,
      t.notifications.dueBody,
    ],
  );

  useEffect(() => {
    checkDueOccurrences('mount');

    const intervalId = window.setInterval(
      () => checkDueOccurrences('interval'),
      CHECK_INTERVAL_MS,
    );
    const handleResume = () => {
      checkDueOccurrences('resume');
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDueOccurrences('resume');
      }
    };

    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkDueOccurrences]);

  return null;
}
