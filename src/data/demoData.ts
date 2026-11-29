import { createOccurrenceForDate } from '../lib/occurrences';
import { getLocalTodayDateKey } from '../lib/time';
import type { DawaDostLocalState, Reminder } from '../types/reminder';

export const SAFETY_NOTICE_TEXT =
  'Dawa Dost is a prototype reminder tool, not a medical service, and does not provide medical advice. Follow instructions from your healthcare professional.';

export const DEMO_DATA_LABEL = 'Demo data • Stored in this browser only';

export const DEMO_PROFILE_NAME = 'Demo family member';

export const DEFAULT_DEMO_PREFERENCES = {
  language: 'en' as const,
  memberDisplayName: DEMO_PROFILE_NAME,
  spokenPromptsEnabled: true,
  notificationsEnabled: false,
  hideDetails: false,
};

/**
 * Fictional sample reminder scenario (zero real medicines or suggested doses).
 * For optional exploration only; never treat as medical advice or real patient records.
 */
export const DEMO_SCENARIO_REMINDER: Reminder = {
  id: 'demo-sample-medicine',
  medicineName: 'Sample medicine',
  doseText: 'As written on sample instructions',
  scheduledTime: '09:00',
  repeat: { type: 'once' },
  responseStatus: 'upcoming',
  scheduleState: 'active',
  origin: 'demo',
  sourceLabel: 'Demo entry • Sample schedule',
};

export const DEFAULT_DEMO_REMINDERS: Reminder[] = [DEMO_SCENARIO_REMINDER];

export function isDemoProfileName(name: string): boolean {
  return name.trim() === DEMO_PROFILE_NAME;
}

/**
 * Distinguishes fictional sample reminders from reminders added by the user.
 */
export function isDemoReminder(
  reminder: Pick<Reminder, 'id' | 'origin' | 'sourceLabel'>,
): boolean {
  if (reminder.origin === 'demo') return true;
  if (reminder.origin === 'user') return false;
  return (
    reminder.id.startsWith('demo-') ||
    reminder.sourceLabel.trim().toLowerCase().startsWith('demo')
  );
}

export function createInitialDemoState(): DawaDostLocalState {
  const todayKey = getLocalTodayDateKey();
  const reminders = DEFAULT_DEMO_REMINDERS.map((item) => ({
    ...item,
    scheduledDate: todayKey,
  }));
  return {
    preferences: { ...DEFAULT_DEMO_PREFERENCES },
    reminders,
    occurrences: reminders.map((item) => createOccurrenceForDate(item, todayKey)),
    alertedOccurrences: [],
    selectedInputMethod: null,
    draftReminder: null,
    lastSavedReminderId: null,
  };
}
