import type { Reminder, ReminderOccurrence } from '../types/reminder';
import {
  buildOccurrenceAlertKey,
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  getOccurrenceLifecycleStatus,
} from './occurrences';
import { isReminderScheduledForDate } from './repeat';
import { timeToMinutes } from './time';

const VALID_TIME_24_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Formats a Date as a local calendar date key ("YYYY-MM-DD") without UTC shifting.
 */
export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns total minutes elapsed since local midnight for the given Date.
 */
export function getMinutesOfDay(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Resolves the effective 24-hour target time ("HH:MM") for an occurrence whose parent schedule
 * is active on `date`, including both scheduled today and cross-day snoozed occurrences targeting today.
 */
export function getEffectiveOccurrenceDueTime24(
  occurrence: ReminderOccurrence,
  parentReminder: Reminder | undefined,
  date: Date = new Date(),
): string | null {
  if (!parentReminder || parentReminder.scheduleState !== 'active') {
    return null;
  }

  const localDateKey = getLocalDateKey(date);
  const effectiveDateKey = getOccurrenceEffectiveDateKey(occurrence);
  if (effectiveDateKey !== localDateKey) {
    return null;
  }

  if (occurrence.responseStatus === 'snoozed') {
    return occurrence.snoozedUntil &&
      VALID_TIME_24_RE.test(occurrence.snoozedUntil)
      ? occurrence.snoozedUntil
      : null;
  }

  if (
    parentReminder.repeat.type !== 'once' &&
    !isReminderScheduledForDate(parentReminder, date)
  ) {
    return null;
  }

  if (
    occurrence.responseStatus === 'upcoming' ||
    occurrence.responseStatus === 'due'
  ) {
    const effective = getOccurrenceEffectiveTime24(occurrence);
    return VALID_TIME_24_RE.test(effective) ? effective : null;
  }

  return null;
}

/**
 * Stable alert key for an occurrence at an effective clock time ("HH:MM"),
 * used to prevent duplicate in-app alerts or browser notifications.
 */
export function buildOccurrenceKey(
  reminderId: string,
  localDateKey: string,
  effectiveTime24: string,
): string {
  return buildOccurrenceAlertKey(`${reminderId}::${localDateKey}`, effectiveTime24);
}

export interface DueOccurrenceMatch {
  occurrence: ReminderOccurrence;
  reminder: Reminder;
  effectiveTime24: string;
  dueMinutes: number;
  occurrenceKey: string;
}

/**
 * Finds all currently due active occurrences for the current local calendar date (`<= currentMinutes`),
 * preserving snoozed and recurring items separately in chronological order.
 */
export function findDueOccurrencesForDate(
  reminders: readonly Reminder[],
  occurrences: readonly ReminderOccurrence[],
  now: Date = new Date(),
): DueOccurrenceMatch[] {
  const reminderMap = new Map<string, Reminder>();
  for (const reminder of reminders) {
    reminderMap.set(reminder.id, reminder);
  }

  const matches: DueOccurrenceMatch[] = [];
  for (const occurrence of occurrences) {
    const reminder = reminderMap.get(occurrence.reminderId);
    if (!reminder || reminder.scheduleState !== 'active') continue;
    if (getOccurrenceLifecycleStatus(occurrence, reminder, now) !== 'due') {
      continue;
    }

    const effectiveTime24 = getOccurrenceEffectiveTime24(occurrence);
    if (!VALID_TIME_24_RE.test(effectiveTime24)) continue;

    matches.push({
      occurrence,
      reminder,
      effectiveTime24,
      dueMinutes: timeToMinutes(effectiveTime24),
      occurrenceKey: buildOccurrenceAlertKey(occurrence.id, effectiveTime24),
    });
  }

  matches.sort((a, b) => {
    if (a.dueMinutes !== b.dueMinutes) {
      return a.dueMinutes - b.dueMinutes;
    }
    const origDiff =
      timeToMinutes(a.occurrence.scheduledTime) -
      timeToMinutes(b.occurrence.scheduledTime);
    if (origDiff !== 0) return origDiff;
    return a.occurrence.id.localeCompare(b.occurrence.id);
  });

  return matches;
}

export interface FindNextDueOccurrenceParams {
  reminders: readonly Reminder[];
  occurrences: readonly ReminderOccurrence[];
  alertedOccurrences: readonly string[];
  now?: Date;
  windowStartMinutes: number;
}

/**
 * Finds the next active, un-alerted occurrence whose time arrives within the open session window.
 */
export function findNextDueOccurrence({
  reminders,
  occurrences,
  alertedOccurrences,
  now = new Date(),
  windowStartMinutes,
}: FindNextDueOccurrenceParams): DueOccurrenceMatch | null {
  const currentMinutes = getMinutesOfDay(now);
  const alertedSet = new Set(alertedOccurrences);
  const dueForToday = findDueOccurrencesForDate(reminders, occurrences, now);

  for (const match of dueForToday) {
    const matchesWindow =
      match.dueMinutes === currentMinutes ||
      (match.dueMinutes >= windowStartMinutes &&
        match.dueMinutes <= currentMinutes);
    if (!matchesWindow) continue;
    if (alertedSet.has(match.occurrenceKey)) continue;
    return match;
  }

  return null;
}
