import type { Messages } from '../i18n/translations';
import { getLocalTodayDateKey, isValidDateKey } from './time';
import type {
  DraftReminderRepeat,
  Reminder,
  ReminderRepeatSchedule,
  ReminderRepeatType,
  WeekdayKey,
} from '../types/reminder';

export const WEEKDAY_ORDER: readonly WeekdayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
] as const;

const JS_DAY_TO_WEEKDAY: readonly WeekdayKey[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
] as const;

const VALID_WEEKDAYS = new Set<WeekdayKey>(WEEKDAY_ORDER);

export function isValidRepeatType(value: unknown): value is ReminderRepeatType {
  return value === 'once' || value === 'daily' || value === 'weekly';
}

/**
 * Normalizes a list of weekday keys into deduplicated fixed Mon-Sun display order.
 */
export function normalizeWeekdays(rawDays: unknown): WeekdayKey[] {
  if (!Array.isArray(rawDays)) return [];
  const chosen = new Set<WeekdayKey>();
  for (const item of rawDays) {
    if (typeof item === 'string' && VALID_WEEKDAYS.has(item as WeekdayKey)) {
      chosen.add(item as WeekdayKey);
    }
  }
  return WEEKDAY_ORDER.filter((day) => chosen.has(day));
}

/**
 * Safely parses stored repeat values, defaulting legacy reminders without a repeat
 * value conservatively to `{ type: 'once' }` without guessing a recurring schedule.
 */
export function parseReminderRepeat(raw: unknown): ReminderRepeatSchedule {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { type: 'once' };
  }
  const candidate = raw as { type?: unknown; daysOfWeek?: unknown };
  if (candidate.type === 'daily') {
    return { type: 'daily' };
  }
  if (candidate.type === 'weekly') {
    const days = normalizeWeekdays(candidate.daysOfWeek);
    if (days.length > 0) {
      return { type: 'weekly', daysOfWeek: days };
    }
    return { type: 'once' };
  }
  return { type: 'once' };
}

/**
 * Parses an optional draft repeat object without ever supplying a default choice.
 */
export function parseDraftRepeat(raw: unknown): DraftReminderRepeat | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const candidate = raw as { type?: unknown; daysOfWeek?: unknown };
  const days = normalizeWeekdays(candidate.daysOfWeek);
  const type = isValidRepeatType(candidate.type) ? candidate.type : undefined;

  if (!type && days.length === 0) {
    return undefined;
  }
  return {
    type,
    daysOfWeek: days.length > 0 ? days : undefined,
  };
}

/**
 * Validates that a draft repeat selection is complete and explicit before saving.
 */
export function validateRepeatSelection(
  repeat: DraftReminderRepeat | ReminderRepeatSchedule | undefined,
): ReminderRepeatSchedule | null {
  if (!repeat?.type) return null;
  if (repeat.type === 'once') return { type: 'once' };
  if (repeat.type === 'daily') return { type: 'daily' };
  if (repeat.type === 'weekly') {
    const days = normalizeWeekdays(repeat.daysOfWeek);
    if (days.length === 0) return null;
    return { type: 'weekly', daysOfWeek: days };
  }
  return null;
}

export function areRepeatSchedulesEqual(
  a: ReminderRepeatSchedule | undefined,
  b: ReminderRepeatSchedule | undefined,
): boolean {
  const normA = parseReminderRepeat(a);
  const normB = parseReminderRepeat(b);
  if (normA.type !== normB.type) return false;
  if (normA.type !== 'weekly') return true;
  const daysA = normA.daysOfWeek ?? [];
  const daysB = normB.daysOfWeek ?? [];
  return (
    daysA.length === daysB.length &&
    daysA.every((day, index) => day === daysB[index])
  );
}

/**
 * Returns the weekday key for a local Date without UTC conversion.
 */
export function getWeekdayKeyForDate(date: Date = new Date()): WeekdayKey {
  return JS_DAY_TO_WEEKDAY[date.getDay()] ?? 'mon';
}

/**
 * Checks whether a reminder has an explicit local calendar date and is scheduled for `date`.
 * Reminders without a `scheduledDate` never match automatic dates until the user reviews them.
 */
export function isReminderScheduledForDate(
  reminder: Pick<Reminder, 'repeat' | 'scheduledDate'>,
  date: Date = new Date(),
): boolean {
  const scheduledDate = reminder.scheduledDate?.trim();
  if (!scheduledDate || !isValidDateKey(scheduledDate)) {
    return false;
  }

  const targetDateKey = getLocalTodayDateKey(date);
  const repeat = reminder.repeat ?? { type: 'once' };

  if (repeat.type === 'once') {
    return targetDateKey === scheduledDate;
  }

  if (targetDateKey < scheduledDate) {
    return false;
  }

  if (repeat.type === 'daily') {
    return true;
  }

  const selectedDays = normalizeWeekdays(repeat.daysOfWeek);
  if (selectedDays.length === 0) {
    return false;
  }
  return selectedDays.includes(getWeekdayKeyForDate(date));
}

/**
 * Formats a saved or complete repeat schedule into clear localized display text.
 */
export function formatRepeatScheduleLabel(
  repeat: ReminderRepeatSchedule,
  messages: Messages,
): string {
  if (repeat.type === 'daily') {
    return messages.repeat.everyDay;
  }
  if (repeat.type === 'weekly') {
    const days = normalizeWeekdays(repeat.daysOfWeek);
    if (days.length > 0) {
      const dayLabels = days.map((day) => messages.repeat.weekdays[day].short);
      return messages.repeat.selectedDaysSummary(dayLabels.join(', '));
    }
  }
  return messages.repeat.once;
}
