export type AppLanguage = 'en' | 'hi';

export type ReminderInputMethod = 'voice' | 'type';

/**
 * Neutral occurrence states aligned with the lifecycle:
 * Upcoming -> Due -> Taken or Remind me later, with "No response yet" when unanswered.
 */
export type ReminderResponseStatus =
  | 'upcoming'
  | 'due'
  | 'taken'
  | 'snoozed'
  | 'no_response';

export type ReminderScheduleState = 'active' | 'paused';

export type TimeOfDayGroup = 'morning' | 'afternoon' | 'evening';

export type ReminderRepeatType = 'once' | 'daily' | 'weekly';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface ReminderRepeatSchedule {
  type: ReminderRepeatType;
  /** Selected days in fixed Mon-Sun order when `type === 'weekly'`. */
  daysOfWeek?: WeekdayKey[];
}

/**
 * Core schedule definition covering medicine name, user-entered dose text,
 * explicit start/calendar date ("YYYY-MM-DD"), scheduled time ("HH:MM"),
 * explicit repeat pattern, and active/paused schedule state.
 * Individual scheduled instances and responses live separately in `ReminderOccurrence`.
 */
export interface Reminder {
  id: string;
  medicineName: string;
  doseText: string;
  /** Local calendar "YYYY-MM-DD" date for "Once", or start date for recurring reminders. Absent only on unreviewed legacy stored entries. */
  scheduledDate?: string;
  /** Optional internal local "YYYY-MM-DD" lower bound for future occurrence generation after an edit past today's new time. */
  occurrencesFromDate?: string;
  /** 24-hour "HH:MM" string formatted for display with 12-hour IST conventions. */
  scheduledTime: string;
  /** Explicit repeat schedule ("once", "daily", or "weekly" with selected days). */
  repeat: ReminderRepeatSchedule;
  scheduleState: ReminderScheduleState;
  /** Legacy response fields kept optional only for migrating older stored browser data or previews. */
  responseStatus?: ReminderResponseStatus;
  respondedAt?: string;
  respondedDateKey?: string;
  snoozedUntil?: string;
  /** Provenance distinguishing fictional demo entries from user-created reminders. */
  origin?: 'demo' | 'user';
  /** Provenance label such as "Entered by you" or "Demo entry • Sample schedule". */
  sourceLabel: string;
}

/**
 * First-class scheduled occurrence tracked separately from its parent reminder schedule.
 * Holds a deterministic ID (`${reminderId}::${scheduledDate}`), local calendar date/time,
 * response state/timestamp, and any occurrence-local "Remind me later" deferral time.
 */
export interface ReminderOccurrence {
  id: string;
  reminderId: string;
  /** Snapshot of the medicine name when this occurrence was scheduled/recorded. */
  medicineName?: string;
  /** Snapshot of the dose text when this occurrence was scheduled/recorded. */
  doseText?: string;
  /** Local calendar date "YYYY-MM-DD" for this specific occurrence. */
  scheduledDate: string;
  /** 24-hour "HH:MM" time inherited from the reminder schedule when materialized. */
  scheduledTime: string;
  responseStatus: ReminderResponseStatus;
  /** Display timestamp string when user tapped Taken or Remind me later, e.g. "8:05 AM". */
  respondedAt?: string;
  /** Local "YYYY-MM-DD" calendar date when `respondedAt` was recorded. */
  respondedDateKey?: string;
  /** Occurrence-specific local "YYYY-MM-DD" date if deferred to a chosen day (defaults to `scheduledDate`). */
  snoozedDate?: string;
  /** Occurrence-specific 24-hour "HH:MM" time if deferred via Remind me later (never alters schedule). */
  snoozedUntil?: string;
}

export interface DraftReminderRepeat {
  type?: ReminderRepeatType;
  daysOfWeek?: WeekdayKey[];
}

export interface DraftReminder {
  /** Present only when editing an existing reminder in place rather than adding a new one. */
  editingReminderId?: string;
  medicineName: string;
  doseText: string;
  /** Local "YYYY-MM-DD" calendar date (reminder date for Once, start date for daily/weekly). */
  scheduledDate?: string;
  /** Exact user-spoken or typed date phrase prior to review/date-picker selection. */
  scheduledDateText?: string;
  /** Exact user-spoken or typed time text prior to review/edit confirmation. */
  scheduledTimeText: string;
  /** Validated 24-hour "HH:MM" time value when explicitly selected in the time input. */
  scheduledTime24?: string;
  /** Explicit repeat selection; remains undefined until the user chooses an option. */
  repeat?: DraftReminderRepeat;
  sourceMethod: ReminderInputMethod;
}

export interface AppPreferences {
  language: AppLanguage;
  memberDisplayName: string;
  spokenPromptsEnabled: boolean;
  notificationsEnabled: boolean;
  hideDetails: boolean;
}

export interface DawaDostLocalState {
  preferences: AppPreferences;
  reminders: Reminder[];
  occurrences: ReminderOccurrence[];
  alertedOccurrences: string[];
  selectedInputMethod: ReminderInputMethod | null;
  draftReminder: DraftReminder | null;
  lastSavedReminderId: string | null;
}
