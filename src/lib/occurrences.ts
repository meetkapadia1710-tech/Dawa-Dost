import { isReminderScheduledForDate } from './repeat';
import {
  addDaysToDateKey,
  getLocalTodayDateKey,
  isValidDateKey,
  maxDateKey,
  parseDateKeyToLocalDate,
  timeToMinutes,
} from './time';
import type {
  Reminder,
  ReminderOccurrence,
  ReminderResponseStatus,
} from '../types/reminder';

const VALID_TIME_24_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Upcoming materialization window in local calendar days (inclusive of the anchor day).
 * Two weeks ensures single-weekday weekly schedules show multiple upcoming dates without bloat.
 */
export const UPCOMING_OCCURRENCE_HORIZON_DAYS = 14;

/**
 * Deterministic stable identifier for a scheduled occurrence on a specific local calendar date.
 * Because each reminder defines one schedule time and pattern, `(reminderId, scheduledDate)`
 * is unique across app refreshes, browser restarts, and day rollovers.
 */
export function buildStableOccurrenceId(
  reminderId: string,
  scheduledDate: string,
): string {
  return `${reminderId}::${scheduledDate}`;
}

/**
 * Unique alert key scoped to a specific occurrence and its effective trigger time (`HH:MM`).
 * Used to avoid duplicate due alerts on refresh while still allowing a snoozed time to alert later.
 */
export function buildOccurrenceAlertKey(
  occurrenceId: string,
  effectiveTime24: string,
): string {
  return `${occurrenceId}::${effectiveTime24}`;
}

/**
 * Returns the effective local calendar date key ("YYYY-MM-DD") for an occurrence:
 * uses explicit `snoozedDate` when snoozed, otherwise its original `scheduledDate`.
 */
export function getOccurrenceEffectiveDateKey(
  occurrence: Pick<
    ReminderOccurrence,
    'scheduledDate' | 'responseStatus' | 'snoozedDate' | 'snoozedUntil'
  >,
): string {
  if (
    occurrence.responseStatus === 'snoozed' &&
    occurrence.snoozedUntil &&
    VALID_TIME_24_RE.test(occurrence.snoozedUntil) &&
    occurrence.snoozedDate &&
    isValidDateKey(occurrence.snoozedDate)
  ) {
    return occurrence.snoozedDate;
  }
  return occurrence.scheduledDate;
}

/**
 * Returns the effective 24-hour clock target for an occurrence (deferral time when snoozed,
 * otherwise its scheduled time).
 */
export function getOccurrenceEffectiveTime24(
  occurrence: Pick<
    ReminderOccurrence,
    'scheduledTime' | 'responseStatus' | 'snoozedUntil'
  >,
): string {
  if (
    occurrence.responseStatus === 'snoozed' &&
    occurrence.snoozedUntil &&
    VALID_TIME_24_RE.test(occurrence.snoozedUntil)
  ) {
    return occurrence.snoozedUntil;
  }
  return occurrence.scheduledTime;
}

/**
 * Computes the consistent user-visible lifecycle state for an occurrence:
 * Upcoming -> Due -> Taken or Remind me later, with No response yet when older & unanswered.
 * Preserves recorded user selections (`taken` and `snoozed` timestamps/targets) across refreshes.
 */
export function getOccurrenceLifecycleStatus(
  occurrence: Pick<
    ReminderOccurrence,
    | 'scheduledDate'
    | 'scheduledTime'
    | 'responseStatus'
    | 'snoozedDate'
    | 'snoozedUntil'
  >,
  parentReminder?: Pick<Reminder, 'scheduleState'>,
  now: Date = new Date(),
): ReminderResponseStatus {
  if (occurrence.responseStatus === 'taken') return 'taken';
  if (occurrence.responseStatus === 'no_response') return 'no_response';

  const todayKey = getLocalTodayDateKey(now);
  const effectiveDate = getOccurrenceEffectiveDateKey(occurrence);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const effectiveMinutes = timeToMinutes(getOccurrenceEffectiveTime24(occurrence));
  const isScheduleActive = !parentReminder || parentReminder.scheduleState === 'active';

  if (occurrence.responseStatus === 'snoozed') {
    if (
      effectiveDate === todayKey &&
      isScheduleActive &&
      effectiveMinutes <= currentMinutes
    ) {
      return 'due';
    }
    return 'snoozed';
  }

  if (effectiveDate < todayKey) {
    return 'no_response';
  }

  if (effectiveDate === todayKey) {
    if (isScheduleActive && effectiveMinutes <= currentMinutes) {
      return 'due';
    }
    return 'upcoming';
  }

  return 'upcoming';
}

/**
 * Creates a fresh `upcoming` occurrence record for a reminder on a validated local calendar date,
 * capturing medicine name and dose snapshots as of scheduling time.
 */
export function createOccurrenceForDate(
  reminder: Pick<Reminder, 'id' | 'medicineName' | 'doseText' | 'scheduledTime'>,
  scheduledDate: string,
  idOverride?: string,
): ReminderOccurrence {
  return {
    id: idOverride ?? buildStableOccurrenceId(reminder.id, scheduledDate),
    reminderId: reminder.id,
    medicineName: reminder.medicineName,
    doseText: reminder.doseText,
    scheduledDate,
    scheduledTime: reminder.scheduledTime,
    responseStatus: 'upcoming',
  };
}

/**
 * Computes local calendar date keys ("YYYY-MM-DD") that `reminder` schedules within the window.
 * Uses local calendar date construction (`Date(year, month, day + offset)`), never fixed 24h intervals.
 *
 * - "Once": strictly `[reminder.scheduledDate]` (1 occurrence total, never repeating).
 * - "Every day" / "Selected days": matching dates from `max(anchorDateKey, reminder.scheduledDate)`
 *   through `UPCOMING_OCCURRENCE_HORIZON_DAYS` days ahead.
 * - Reminders missing a valid `scheduledDate`: returns `[]` (never invents a schedule date).
 */
export function getScheduledDatesForReminderInWindow(
  reminder: Pick<
    Reminder,
    'repeat' | 'scheduledDate' | 'occurrencesFromDate'
  >,
  anchorDateKey: string,
  horizonDays: number = UPCOMING_OCCURRENCE_HORIZON_DAYS,
): string[] {
  const scheduledDate = reminder.scheduledDate?.trim();
  if (!scheduledDate || !isValidDateKey(scheduledDate)) {
    return [];
  }

  const repeat = reminder.repeat ?? { type: 'once' };
  if (repeat.type === 'once') {
    return [scheduledDate];
  }

  const effectiveStartKey = reminder.occurrencesFromDate
    ? maxDateKey(scheduledDate, reminder.occurrencesFromDate)
    : scheduledDate;
  const windowStartKey = maxDateKey(anchorDateKey, effectiveStartKey);
  const dates: string[] = [];

  for (let offset = 0; offset < horizonDays; offset += 1) {
    const candidateKey = addDaysToDateKey(windowStartKey, offset);
    const candidateDate = parseDateKeyToLocalDate(candidateKey);
    if (!candidateDate) continue;
    if (isReminderScheduledForDate(reminder, candidateDate)) {
      dates.push(candidateKey);
    }
  }

  return dates;
}

function sortOccurrencesDeterministically(
  items: ReminderOccurrence[],
): ReminderOccurrence[] {
  return items.slice().sort((a, b) => {
    const aDate = getOccurrenceEffectiveDateKey(a);
    const bDate = getOccurrenceEffectiveDateKey(b);
    if (aDate !== bDate) {
      return aDate < bDate ? -1 : 1;
    }
    const timeDiff =
      timeToMinutes(getOccurrenceEffectiveTime24(a)) -
      timeToMinutes(getOccurrenceEffectiveTime24(b));
    if (timeDiff !== 0) return timeDiff;
    if (a.scheduledDate !== b.scheduledDate) {
      return a.scheduledDate < b.scheduledDate ? -1 : 1;
    }
    const origTimeDiff =
      timeToMinutes(a.scheduledTime) - timeToMinutes(b.scheduledTime);
    if (origTimeDiff !== 0) return origTimeDiff;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

function areOccurrencesListsEqual(
  a: readonly ReminderOccurrence[],
  b: readonly ReminderOccurrence[],
): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const left = a[i];
    const right = b[i];
    if (
      left.id !== right.id ||
      left.reminderId !== right.reminderId ||
      left.medicineName !== right.medicineName ||
      left.doseText !== right.doseText ||
      left.scheduledDate !== right.scheduledDate ||
      left.scheduledTime !== right.scheduledTime ||
      left.responseStatus !== right.responseStatus ||
      left.respondedAt !== right.respondedAt ||
      left.respondedDateKey !== right.respondedDateKey ||
      left.snoozedDate !== right.snoozedDate ||
      left.snoozedUntil !== right.snoozedUntil
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Migrates older saved reminders that carried single-slot response fields directly on `Reminder`
 * before `occurrences` existed in local storage. Preserves reminders missing `scheduledDate`
 * without inventing dates.
 */
export function migrateLegacyRemindersToOccurrences(
  reminders: readonly Reminder[],
  now: Date = new Date(),
): ReminderOccurrence[] {
  const todayKey = getLocalTodayDateKey(now);
  const migrated: ReminderOccurrence[] = [];

  for (const reminder of reminders) {
    if (!reminder.scheduledDate || !isValidDateKey(reminder.scheduledDate)) {
      continue;
    }

    const legacyStatus = reminder.responseStatus;
    const hasRecordedResponse =
      legacyStatus === 'taken' ||
      legacyStatus === 'snoozed' ||
      legacyStatus === 'no_response' ||
      Boolean(reminder.respondedAt) ||
      Boolean(reminder.respondedDateKey);

    if (!hasRecordedResponse) {
      continue;
    }

    const repeatType = reminder.repeat?.type ?? 'once';
    let targetDateKey: string | undefined;

    if (repeatType === 'once') {
      targetDateKey = reminder.scheduledDate;
    } else if (
      reminder.respondedDateKey &&
      isValidDateKey(reminder.respondedDateKey)
    ) {
      targetDateKey = reminder.respondedDateKey;
    } else if (reminder.scheduledDate <= todayKey) {
      targetDateKey = todayKey;
    }

    if (!targetDateKey || !isValidDateKey(targetDateKey)) {
      continue;
    }

    const snoozedUntil =
      legacyStatus === 'snoozed' &&
      reminder.snoozedUntil &&
      VALID_TIME_24_RE.test(reminder.snoozedUntil)
        ? reminder.snoozedUntil
        : undefined;

    const status: ReminderResponseStatus =
      legacyStatus === 'snoozed' && !snoozedUntil
        ? 'no_response'
        : legacyStatus ?? 'upcoming';

    migrated.push({
      id: buildStableOccurrenceId(reminder.id, targetDateKey),
      reminderId: reminder.id,
      medicineName: reminder.medicineName,
      doseText: reminder.doseText,
      scheduledDate: targetDateKey,
      scheduledTime: reminder.scheduledTime,
      responseStatus: status,
      respondedAt: reminder.respondedAt,
      respondedDateKey: reminder.respondedDateKey,
      snoozedUntil,
    });
  }

  return migrated;
}

export interface SyncOccurrencesParams {
  reminders: readonly Reminder[];
  occurrences: readonly ReminderOccurrence[];
  alertedOccurrences?: readonly string[];
  now?: Date;
  cutoffMinutes?: number;
  isDueFlowRoute?: boolean;
}

export interface SyncOccurrencesResult {
  occurrences: ReminderOccurrence[];
  changed: boolean;
}

/**
 * Synchronizes tracked occurrences with active reminder schedules using local calendar math:
 * - Drops orphaned occurrences whose parent reminder was removed and deduplicates by stable ID.
 * - Stops pending future `upcoming` occurrences for paused reminders while preserving recorded history.
 * - Transitions reached active today `upcoming` occurrences to `'due'` (`Upcoming -> Due`).
 * - Settles only prior-day (`< todayKey`) unresponded `upcoming`/`due` occurrences to `'no_response'`,
 *   without ever overwriting `'taken'` or `'snoozed'` choices or changing today's status on refresh.
 * - Materializes missing occurrences without duplicating existing ones (`idempotent`).
 */
export function syncOccurrences({
  reminders,
  occurrences,
  now = new Date(),
}: SyncOccurrencesParams): SyncOccurrencesResult {
  const todayKey = getLocalTodayDateKey(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMap = new Map<string, Reminder>();
  for (const reminder of reminders) {
    reminderMap.set(reminder.id, reminder);
  }

  const byId = new Map<string, ReminderOccurrence>();

  for (const occ of occurrences) {
    const parent = reminderMap.get(occ.reminderId);
    if (!parent) continue;

    // Paused schedules stop pending future `upcoming` occurrences without erasing recorded responses/history.
    if (
      parent.scheduleState === 'paused' &&
      occ.scheduledDate >= todayKey &&
      occ.responseStatus === 'upcoming'
    ) {
      continue;
    }

    if (!byId.has(occ.id)) {
      const normalizedOcc =
        occ.medicineName && occ.doseText
          ? occ
          : {
              ...occ,
              medicineName: occ.medicineName ?? parent.medicineName,
              doseText: occ.doseText ?? parent.doseText,
            };
      byId.set(occ.id, normalizedOcc);
    }
  }

  // Track existing occurrences per `(reminderId, scheduledDate)` to prevent duplicates while
  // keeping prior-day snoozed occurrences completely separate from today's/future scheduled ones.
  const existingByReminderDate = new Map<string, ReminderOccurrence[]>();
  for (const occ of byId.values()) {
    const key = `${occ.reminderId}::${occ.scheduledDate}`;
    const list = existingByReminderDate.get(key);
    if (list) {
      list.push(occ);
    } else {
      existingByReminderDate.set(key, [occ]);
    }
  }

  // Materialize missing occurrences for active reminders with an explicit calendar/start date.
  for (const reminder of reminders) {
    if (reminder.scheduleState !== 'active') continue;
    const dates = getScheduledDatesForReminderInWindow(reminder, todayKey);
    for (const dateKey of dates) {
      const stableId = buildStableOccurrenceId(reminder.id, dateKey);
      const onDate =
        existingByReminderDate.get(`${reminder.id}::${dateKey}`) ?? [];
      const alreadyCovered = onDate.some(
        (existing) =>
          existing.responseStatus === 'taken' ||
          existing.responseStatus === 'upcoming' ||
          existing.responseStatus === 'due' ||
          existing.responseStatus === 'snoozed' ||
          existing.scheduledTime === reminder.scheduledTime,
      );

      if (alreadyCovered || byId.has(stableId)) {
        if (
          !alreadyCovered &&
          dateKey === todayKey &&
          timeToMinutes(reminder.scheduledTime) > currentMinutes
        ) {
          const rescheduledId = `${reminder.id}::${dateKey}::${reminder.scheduledTime}`;
          if (!byId.has(rescheduledId)) {
            const created = createOccurrenceForDate(
              reminder,
              dateKey,
              rescheduledId,
            );
            byId.set(rescheduledId, created);
            existingByReminderDate.set(`${reminder.id}::${dateKey}`, [
              ...onDate,
              created,
            ]);
          }
        }
        continue;
      }

      const created = createOccurrenceForDate(reminder, dateKey, stableId);
      byId.set(stableId, created);
      existingByReminderDate.set(`${reminder.id}::${dateKey}`, [
        ...onDate,
        created,
      ]);
    }
  }

  // Apply unified lifecycle transitions:
  // - Never mutate user selections (`'taken'` or `'snoozed'`).
  // - Settle unresponded prior-day (`< todayKey`) items to neutral `'no_response'` ("No response yet").
  // - Move today's reached active `'upcoming'` occurrences to `'due'` without turning them into 'no_response'.
  const nextList: ReminderOccurrence[] = [];
  for (const occ of byId.values()) {
    const parent = reminderMap.get(occ.reminderId);
    if (
      (occ.responseStatus === 'upcoming' || occ.responseStatus === 'due') &&
      parent
    ) {
      if (occ.scheduledDate < todayKey) {
        nextList.push({
          ...occ,
          responseStatus: 'no_response',
        });
        continue;
      }

      if (
        occ.scheduledDate === todayKey &&
        parent.scheduleState === 'active' &&
        occ.responseStatus === 'upcoming' &&
        timeToMinutes(occ.scheduledTime) <= currentMinutes
      ) {
        nextList.push({
          ...occ,
          responseStatus: 'due',
        });
        continue;
      }
    }

    nextList.push(occ);
  }

  const sorted = sortOccurrencesDeterministically(nextList);
  const changed = !areOccurrencesListsEqual(occurrences, sorted);
  return {
    occurrences: changed ? sorted : (occurrences as ReminderOccurrence[]),
    changed,
  };
}

/**
 * Returns true when `occ` is a not-yet-completed pending or active snoozed occurrence
 * eligible for recalculation/replacement during a confirmed schedule edit.
 * Never returns true for prior days, Taken responses, settled No-response records,
 * or today occurrences whose scheduled time has already elapsed without a snooze.
 */
export function isOccurrenceReplaceableByScheduleEdit(
  occ: ReminderOccurrence,
  todayKey: string,
  currentMinutes: number,
): boolean {
  const effectiveDate = getOccurrenceEffectiveDateKey(occ);
  if (effectiveDate < todayKey) return false;
  if (occ.responseStatus === 'taken' || occ.responseStatus === 'no_response') {
    return false;
  }
  if (occ.responseStatus === 'snoozed') {
    return true;
  }
  if (occ.scheduledDate > todayKey) return true;
  return timeToMinutes(occ.scheduledTime) > currentMinutes;
}

export interface EditScheduleImpact {
  pendingCount: number;
  snoozedOccurrences: ReminderOccurrence[];
  preservedHistoryCount: number;
  isPaused: boolean;
}

/**
 * Inspects how editing an existing reminder's schedule affects pending, snoozed, and historical
 * occurrences BEFORE the change is applied, so the UI can ask for explicit confirmation.
 */
export function analyzeEditScheduleImpact({
  existingReminder,
  occurrences,
  now = new Date(),
}: {
  existingReminder: Reminder;
  occurrences: readonly ReminderOccurrence[];
  now?: Date;
}): EditScheduleImpact {
  const todayKey = getLocalTodayDateKey(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let pendingCount = 0;
  const snoozedOccurrences: ReminderOccurrence[] = [];
  let preservedHistoryCount = 0;

  for (const occ of occurrences) {
    if (occ.reminderId !== existingReminder.id) continue;

    if (isOccurrenceReplaceableByScheduleEdit(occ, todayKey, currentMinutes)) {
      if (occ.responseStatus === 'snoozed') {
        snoozedOccurrences.push(occ);
      } else {
        pendingCount += 1;
      }
    } else if (
      occ.scheduledDate < todayKey ||
      occ.responseStatus === 'taken' ||
      occ.responseStatus === 'no_response' ||
      timeToMinutes(occ.scheduledTime) <= currentMinutes
    ) {
      preservedHistoryCount += 1;
    }
  }

  return {
    pendingCount,
    snoozedOccurrences,
    preservedHistoryCount,
    isPaused: existingReminder.scheduleState === 'paused',
  };
}

/**
 * Reconciles occurrences when an existing reminder is edited.
 * - Past records, Taken records, and settled No-response entries ALWAYS retain their original
 *   medicineName, doseText, scheduledTime, and response status untouched.
 * - If date, time, or repeat changed, pending and active snoozed occurrences are removed for
 *   recalculation from the new schedule without marking anything Taken/No response/missed.
 * - If only medicineName/doseText changed, only future pending `'upcoming'` occurrences reflect
 *   the new text while past/responded/snoozed snapshots remain untouched.
 */
export function reconcileOccurrencesAfterReminderEdit(
  occurrences: readonly ReminderOccurrence[],
  updatedReminder: Reminder,
  options: { scheduleChanged: boolean; nameOrDoseChanged: boolean },
  now: Date = new Date(),
): ReminderOccurrence[] {
  const todayKey = getLocalTodayDateKey(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  if (options.scheduleChanged) {
    return occurrences.filter((occ) => {
      if (occ.reminderId !== updatedReminder.id) return true;
      return !isOccurrenceReplaceableByScheduleEdit(occ, todayKey, currentMinutes);
    });
  }

  if (!options.nameOrDoseChanged) {
    return occurrences as ReminderOccurrence[];
  }

  return occurrences.map((occ) => {
    if (occ.reminderId !== updatedReminder.id) return occ;
    const isFuturePendingUpcoming =
      occ.responseStatus === 'upcoming' &&
      (occ.scheduledDate > todayKey ||
        (occ.scheduledDate === todayKey &&
          timeToMinutes(occ.scheduledTime) > currentMinutes));
    if (!isFuturePendingUpcoming) {
      return occ;
    }
    return {
      ...occ,
      medicineName: updatedReminder.medicineName,
      doseText: updatedReminder.doseText,
    };
  });
}

/**
 * Resolves the target occurrence when navigating to Reminder due / Taken / Remind me later.
 */
export function resolveTargetOccurrence(
  occurrences: readonly ReminderOccurrence[],
  reminders: readonly Reminder[],
  options: {
    occurrenceId?: string | null;
    reminderId?: string | null;
    now?: Date;
  },
): { occurrence: ReminderOccurrence; reminder: Reminder } | null {
  const now = options.now ?? new Date();
  const todayKey = getLocalTodayDateKey(now);
  const reminderMap = new Map(reminders.map((r) => [r.id, r]));

  if (options.occurrenceId) {
    const exactOcc = occurrences.find((o) => o.id === options.occurrenceId);
    if (exactOcc) {
      const parent = reminderMap.get(exactOcc.reminderId);
      if (parent) return { occurrence: exactOcc, reminder: parent };
    }
  }

  if (options.reminderId) {
    const parent = reminderMap.get(options.reminderId);
    if (parent) {
      const forReminder = occurrences.filter((o) => o.reminderId === parent.id);
      const best =
        forReminder.find(
          (o) =>
            getOccurrenceEffectiveDateKey(o) === todayKey &&
            (o.responseStatus === 'due' ||
              o.responseStatus === 'upcoming' ||
              o.responseStatus === 'snoozed'),
        ) ??
        forReminder.find(
          (o) => getOccurrenceEffectiveDateKey(o) === todayKey,
        ) ??
        forReminder.find(
          (o) =>
            getOccurrenceEffectiveDateKey(o) > todayKey &&
            (o.responseStatus === 'upcoming' ||
              o.responseStatus === 'snoozed'),
        ) ??
        forReminder[forReminder.length - 1];

      if (best) return { occurrence: best, reminder: parent };
    }
  }

  const activeIds = new Set(
    reminders.filter((r) => r.scheduleState !== 'paused').map((r) => r.id),
  );

  const fallbackOcc =
    occurrences.find(
      (o) =>
        activeIds.has(o.reminderId) &&
        getOccurrenceEffectiveDateKey(o) === todayKey &&
        o.responseStatus === 'due',
    ) ??
    occurrences.find(
      (o) =>
        activeIds.has(o.reminderId) &&
        getOccurrenceEffectiveDateKey(o) === todayKey &&
        (o.responseStatus === 'upcoming' || o.responseStatus === 'snoozed'),
    ) ??
    occurrences.find(
      (o) =>
        activeIds.has(o.reminderId) &&
        getOccurrenceEffectiveDateKey(o) === todayKey &&
        o.responseStatus !== 'taken',
    ) ??
    occurrences.find(
      (o) =>
        activeIds.has(o.reminderId) &&
        getOccurrenceEffectiveDateKey(o) >= todayKey,
    ) ??
    occurrences[0];

  if (!fallbackOcc) return null;
  const fallbackParent = reminderMap.get(fallbackOcc.reminderId);
  return fallbackParent
    ? { occurrence: fallbackOcc, reminder: fallbackParent }
    : null;
}
