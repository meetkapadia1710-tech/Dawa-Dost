import { createInitialDemoState } from '../data/demoData';
import {
  migrateLegacyRemindersToOccurrences,
  syncOccurrences,
} from './occurrences';
import { parseDraftRepeat, parseReminderRepeat } from './repeat';
import { isValidDateKey } from './time';
import type {
  DawaDostLocalState,
  DraftReminder,
  Reminder,
  ReminderOccurrence,
  ReminderResponseStatus,
  ReminderScheduleState,
} from '../types/reminder';

export const STORAGE_KEY = 'dawadost_foundation_state_v1';
export const CURRENT_STORAGE_SCHEMA_VERSION = 1;

const STORAGE_PROBE_KEY = '__dawadost_storage_probe__';
const VALID_TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const VALID_DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

const FORBIDDEN_RECORD_KEYS = new Set<string>([
  '__proto__',
  'constructor',
  'prototype',
]);

const KNOWN_ROOT_KEYS = new Set<string>([
  'schemaVersion',
  'preferences',
  'reminders',
  'occurrences',
  'alertedOccurrences',
  'selectedInputMethod',
  'draftReminder',
  'lastSavedReminderId',
]);

const KNOWN_PREF_KEYS = new Set<string>([
  'language',
  'memberDisplayName',
  'spokenPromptsEnabled',
  'notificationsEnabled',
  'hideDetails',
]);

const KNOWN_REMINDER_KEYS = new Set<string>([
  'id',
  'medicineName',
  'doseText',
  'scheduledDate',
  'occurrencesFromDate',
  'scheduledTime',
  'repeat',
  'scheduleState',
  'responseStatus',
  'respondedAt',
  'respondedDateKey',
  'snoozedUntil',
  'origin',
  'sourceLabel',
]);

const KNOWN_OCCURRENCE_KEYS = new Set<string>([
  'id',
  'reminderId',
  'medicineName',
  'doseText',
  'scheduledDate',
  'scheduledTime',
  'responseStatus',
  'respondedAt',
  'respondedDateKey',
  'snoozedDate',
  'snoozedUntil',
]);

const KNOWN_DRAFT_KEYS = new Set<string>([
  'editingReminderId',
  'medicineName',
  'doseText',
  'scheduledDate',
  'scheduledDateText',
  'scheduledTimeText',
  'scheduledTime24',
  'repeat',
  'sourceMethod',
]);

export type StorageHealthMode = 'ok' | 'unavailable' | 'full' | 'corrupt';

export type StorageFailureReason =
  | 'unavailable'
  | 'full'
  | 'corrupt_json'
  | 'corrupt_structure'
  | 'unsupported_schema'
  | 'partial_invalid';

export interface StorageHealthState {
  mode: StorageHealthMode;
  reason: StorageFailureReason | null;
  /** True when existing unreadable data remains untouched in browser storage. */
  rawPreserved: boolean;
  /** True when user explicitly confirmed keeping existing storage untouched for this session. */
  userAcknowledgedKeepUntouched: boolean;
  /** True when changes were kept only in memory and not persisted to browser storage. */
  hasSessionOnlyChanges: boolean;
  /** Number of invalid entries skipped during a partial read recovery, if any. */
  skippedEntriesCount: number;
}

export interface StorageLoadResult {
  state: DawaDostLocalState;
  health: StorageHealthState;
  migratedFromLegacy: boolean;
}

export interface StorageWriteResult {
  ok: boolean;
  issue: 'unavailable' | 'full' | null;
}

interface PreservedUnknownFieldStore {
  root: Record<string, unknown>;
  preferences: Record<string, unknown>;
  remindersById: Map<string, Record<string, unknown>>;
  occurrencesById: Map<string, Record<string, unknown>>;
  draft: Record<string, unknown>;
}

function createEmptyUnknownStore(): PreservedUnknownFieldStore {
  return {
    root: {},
    preferences: {},
    remindersById: new Map(),
    occurrencesById: new Map(),
    draft: {},
  };
}

let preservedUnknownFields: PreservedUnknownFieldStore =
  createEmptyUnknownStore();

function resetPreservedUnknownFields(): void {
  preservedUnknownFields = createEmptyUnknownStore();
}

function extractUnknownFields(
  source: Record<string, unknown>,
  knownKeys: ReadonlySet<string>,
): Record<string, unknown> {
  const extras: Record<string, unknown> = {};
  for (const key of Object.keys(source)) {
    if (knownKeys.has(key) || FORBIDDEN_RECORD_KEYS.has(key)) continue;
    extras[key] = source[key];
  }
  return extras;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { name?: string; code?: number };
  return (
    candidate.name === 'QuotaExceededError' ||
    candidate.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    candidate.code === 22 ||
    candidate.code === 1014
  );
}

function isValidTime24(value: unknown): value is string {
  return typeof value === 'string' && VALID_TIME_RE.test(value);
}

function isValidResponseStatus(value: unknown): value is ReminderResponseStatus {
  return (
    value === 'upcoming' ||
    value === 'due' ||
    value === 'taken' ||
    value === 'snoozed' ||
    value === 'no_response'
  );
}

function isValidScheduleState(value: unknown): value is ReminderScheduleState {
  return value === 'active' || value === 'paused';
}

function parseDraftReminder(raw: unknown): {
  value: DraftReminder | null;
  invalid: boolean;
  extras: Record<string, unknown>;
} {
  if (raw === undefined || raw === null) {
    return { value: null, invalid: false, extras: {} };
  }
  if (!isPlainRecord(raw)) {
    return { value: null, invalid: true, extras: {} };
  }
  const candidate = raw as Partial<DraftReminder>;
  if (
    typeof candidate.medicineName !== 'string' ||
    typeof candidate.doseText !== 'string' ||
    typeof candidate.scheduledTimeText !== 'string'
  ) {
    return { value: null, invalid: true, extras: {} };
  }
  const extras = extractUnknownFields(raw, KNOWN_DRAFT_KEYS);
  return {
    invalid: false,
    extras,
    value: {
      editingReminderId:
        typeof candidate.editingReminderId === 'string' &&
        candidate.editingReminderId.trim().length > 0
          ? candidate.editingReminderId
          : undefined,
      medicineName: candidate.medicineName,
      doseText: candidate.doseText,
      scheduledDate:
        typeof candidate.scheduledDate === 'string' &&
        isValidDateKey(candidate.scheduledDate)
          ? candidate.scheduledDate.trim()
          : undefined,
      scheduledDateText:
        typeof candidate.scheduledDateText === 'string'
          ? candidate.scheduledDateText
          : undefined,
      scheduledTimeText: candidate.scheduledTimeText,
      scheduledTime24: isValidTime24(candidate.scheduledTime24)
        ? candidate.scheduledTime24
        : undefined,
      repeat: parseDraftRepeat(candidate.repeat),
      sourceMethod: candidate.sourceMethod === 'type' ? 'type' : 'voice',
    },
  };
}

function parseReminder(raw: unknown): {
  value: Reminder | null;
  extras: Record<string, unknown>;
} {
  if (!isPlainRecord(raw)) return { value: null, extras: {} };
  const candidate = raw as Partial<Reminder>;
  if (
    typeof candidate.id !== 'string' ||
    candidate.id.trim().length === 0 ||
    typeof candidate.medicineName !== 'string' ||
    candidate.medicineName.trim().length === 0 ||
    typeof candidate.doseText !== 'string' ||
    !isValidTime24(candidate.scheduledTime)
  ) {
    return { value: null, extras: {} };
  }

  const origin: 'demo' | 'user' =
    candidate.origin === 'demo' ||
    candidate.id.startsWith('demo-') ||
    (typeof candidate.sourceLabel === 'string' &&
      candidate.sourceLabel.trim().toLowerCase().startsWith('demo'))
      ? 'demo'
      : 'user';

  // Legacy stored reminders without a repeat value preserve all details and default safely to "Once".
  const repeat = parseReminderRepeat(candidate.repeat);

  // Never invent a missing schedule date or override valid date keys.
  const scheduledDate =
    typeof candidate.scheduledDate === 'string' &&
    isValidDateKey(candidate.scheduledDate)
      ? candidate.scheduledDate.trim()
      : undefined;

  const occurrencesFromDate =
    typeof candidate.occurrencesFromDate === 'string' &&
    isValidDateKey(candidate.occurrencesFromDate)
      ? candidate.occurrencesFromDate.trim()
      : undefined;

  const responseStatus: ReminderResponseStatus | undefined =
    isValidResponseStatus(candidate.responseStatus)
      ? candidate.responseStatus
      : undefined;

  const respondedDateKey =
    typeof candidate.respondedDateKey === 'string' &&
    VALID_DATE_KEY_RE.test(candidate.respondedDateKey)
      ? candidate.respondedDateKey
      : undefined;

  const snoozedUntil =
    responseStatus === 'snoozed' && isValidTime24(candidate.snoozedUntil)
      ? candidate.snoozedUntil
      : undefined;

  const extras = extractUnknownFields(raw, KNOWN_REMINDER_KEYS);

  return {
    extras,
    value: {
      id: candidate.id,
      medicineName: candidate.medicineName,
      doseText: candidate.doseText,
      scheduledDate,
      occurrencesFromDate,
      scheduledTime: candidate.scheduledTime,
      repeat,
      scheduleState: isValidScheduleState(candidate.scheduleState)
        ? candidate.scheduleState
        : 'active',
      responseStatus,
      respondedAt:
        typeof candidate.respondedAt === 'string' &&
        candidate.respondedAt.trim().length > 0
          ? candidate.respondedAt
          : undefined,
      respondedDateKey,
      snoozedUntil,
      origin,
      sourceLabel:
        typeof candidate.sourceLabel === 'string' &&
        candidate.sourceLabel.trim().length > 0
          ? candidate.sourceLabel
          : origin === 'demo'
            ? 'Demo entry • Sample schedule'
            : 'Entered by you',
    },
  };
}

function parseOccurrence(raw: unknown): {
  value: ReminderOccurrence | null;
  extras: Record<string, unknown>;
} {
  if (!isPlainRecord(raw)) return { value: null, extras: {} };
  const candidate = raw as Partial<ReminderOccurrence>;
  if (
    typeof candidate.id !== 'string' ||
    candidate.id.trim().length === 0 ||
    typeof candidate.reminderId !== 'string' ||
    candidate.reminderId.trim().length === 0 ||
    typeof candidate.scheduledDate !== 'string' ||
    !isValidDateKey(candidate.scheduledDate) ||
    !isValidTime24(candidate.scheduledTime)
  ) {
    return { value: null, extras: {} };
  }

  const rawStatus: ReminderResponseStatus = isValidResponseStatus(
    candidate.responseStatus,
  )
    ? candidate.responseStatus
    : 'upcoming';

  const snoozedUntil = isValidTime24(candidate.snoozedUntil)
    ? candidate.snoozedUntil
    : undefined;

  const snoozedDate =
    snoozedUntil &&
    typeof candidate.snoozedDate === 'string' &&
    isValidDateKey(candidate.snoozedDate)
      ? candidate.snoozedDate.trim()
      : undefined;

  const extras = extractUnknownFields(raw, KNOWN_OCCURRENCE_KEYS);

  return {
    extras,
    value: {
      id: candidate.id.trim(),
      reminderId: candidate.reminderId.trim(),
      medicineName:
        typeof candidate.medicineName === 'string' &&
        candidate.medicineName.trim().length > 0
          ? candidate.medicineName
          : undefined,
      doseText:
        typeof candidate.doseText === 'string' &&
        candidate.doseText.trim().length > 0
          ? candidate.doseText
          : undefined,
      scheduledDate: candidate.scheduledDate.trim(),
      scheduledTime: candidate.scheduledTime,
      responseStatus:
        rawStatus === 'snoozed' && !snoozedUntil ? 'upcoming' : rawStatus,
      respondedAt:
        typeof candidate.respondedAt === 'string' &&
        candidate.respondedAt.trim().length > 0
          ? candidate.respondedAt
          : undefined,
      respondedDateKey:
        typeof candidate.respondedDateKey === 'string' &&
        isValidDateKey(candidate.respondedDateKey)
          ? candidate.respondedDateKey.trim()
          : undefined,
      snoozedDate,
      snoozedUntil,
    },
  };
}

function parseOccurrencesList(raw: unknown): {
  items: ReminderOccurrence[];
  skippedCount: number;
  malformedCollection: boolean;
  extrasById: Map<string, Record<string, unknown>>;
} {
  if (raw === undefined) {
    return {
      items: [],
      skippedCount: 0,
      malformedCollection: false,
      extrasById: new Map(),
    };
  }
  if (!Array.isArray(raw)) {
    return {
      items: [],
      skippedCount: 1,
      malformedCollection: true,
      extrasById: new Map(),
    };
  }
  const seenIds = new Set<string>();
  const valid: ReminderOccurrence[] = [];
  const extrasById = new Map<string, Record<string, unknown>>();
  let skippedCount = 0;

  for (const item of raw) {
    const parsed = parseOccurrence(item);
    if (!parsed.value || seenIds.has(parsed.value.id)) {
      skippedCount += 1;
      continue;
    }
    seenIds.add(parsed.value.id);
    valid.push(parsed.value);
    if (Object.keys(parsed.extras).length > 0) {
      extrasById.set(parsed.value.id, parsed.extras);
    }
  }

  return {
    items: valid,
    skippedCount,
    malformedCollection: false,
    extrasById,
  };
}

function parseRemindersList(raw: unknown): {
  items: Reminder[];
  skippedCount: number;
  malformedCollection: boolean;
  extrasById: Map<string, Record<string, unknown>>;
} {
  if (raw === undefined) {
    return {
      items: [],
      skippedCount: 0,
      malformedCollection: false,
      extrasById: new Map(),
    };
  }
  if (!Array.isArray(raw)) {
    return {
      items: [],
      skippedCount: 1,
      malformedCollection: true,
      extrasById: new Map(),
    };
  }

  const seenIds = new Set<string>();
  const valid: Reminder[] = [];
  const extrasById = new Map<string, Record<string, unknown>>();
  let skippedCount = 0;

  for (const item of raw) {
    const parsed = parseReminder(item);
    if (!parsed.value || seenIds.has(parsed.value.id)) {
      skippedCount += 1;
      continue;
    }
    seenIds.add(parsed.value.id);
    valid.push(parsed.value);
    if (Object.keys(parsed.extras).length > 0) {
      extrasById.set(parsed.value.id, parsed.extras);
    }
  }

  return {
    items: valid,
    skippedCount,
    malformedCollection: false,
    extrasById,
  };
}

function probeLocalStorageWritable(): StorageWriteResult {
  if (typeof window === 'undefined') {
    return { ok: false, issue: 'unavailable' };
  }
  try {
    const storage = window.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function'
    ) {
      return { ok: false, issue: 'unavailable' };
    }
    storage.setItem(STORAGE_PROBE_KEY, '1');
    storage.removeItem(STORAGE_PROBE_KEY);
    return { ok: true, issue: null };
  } catch (err) {
    return {
      ok: false,
      issue: isQuotaExceededError(err) ? 'full' : 'unavailable',
    };
  }
}

/**
 * Clean first-use browser state before setup or after clearing demo data.
 */
export function createFirstUseState(): DawaDostLocalState {
  return {
    preferences: {
      language: 'en',
      memberDisplayName: '',
      spokenPromptsEnabled: true,
      notificationsEnabled: false,
      hideDetails: false,
    },
    reminders: [],
    occurrences: [],
    alertedOccurrences: [],
    selectedInputMethod: null,
    draftReminder: null,
    lastSavedReminderId: null,
  };
}

export function createHealthyStorageStatus(): StorageHealthState {
  return {
    mode: 'ok',
    reason: null,
    rawPreserved: false,
    userAcknowledgedKeepUntouched: false,
    hasSessionOnlyChanges: false,
    skippedEntriesCount: 0,
  };
}

/**
 * Reports whether a saved demo profile or saved/loaded reminders exist locally.
 */
export function hasSavedDemoProfile(state: DawaDostLocalState): boolean {
  return (
    state.preferences.memberDisplayName.trim().length > 0 ||
    state.reminders.length > 0
  );
}

/**
 * Reads and validates local browser storage using one explicit versioned format,
 * reporting unavailable, malformed, or newer/unsupported schemas cleanly without
 * wiping unreadable data or inventing schedule values.
 */
export function loadLocalStateWithStatus(): StorageLoadResult {
  const fallback = createFirstUseState();
  resetPreservedUnknownFields();

  if (typeof window === 'undefined') {
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: {
        mode: 'unavailable',
        reason: 'unavailable',
        rawPreserved: false,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount: 0,
      },
    };
  }

  let raw: string | null = null;
  try {
    const storage = window.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function'
    ) {
      return {
        state: fallback,
        migratedFromLegacy: false,
        health: {
          mode: 'unavailable',
          reason: 'unavailable',
          rawPreserved: false,
          userAcknowledgedKeepUntouched: false,
          hasSessionOnlyChanges: false,
          skippedEntriesCount: 0,
        },
      };
    }
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: {
        mode: 'unavailable',
        reason: 'unavailable',
        rawPreserved: false,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount: 0,
      },
    };
  }

  if (raw === null) {
    const probe = probeLocalStorageWritable();
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: probe.ok
        ? createHealthyStorageStatus()
        : {
            mode: probe.issue === 'full' ? 'full' : 'unavailable',
            reason: probe.issue ?? 'unavailable',
            rawPreserved: false,
            userAcknowledgedKeepUntouched: false,
            hasSessionOnlyChanges: false,
            skippedEntriesCount: 0,
          },
    };
  }

  let parsedUnknown: unknown;
  try {
    parsedUnknown = JSON.parse(raw);
  } catch {
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: {
        mode: 'corrupt',
        reason: 'corrupt_json',
        rawPreserved: true,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount: 0,
      },
    };
  }

  if (!isPlainRecord(parsedUnknown)) {
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: {
        mode: 'corrupt',
        reason: 'corrupt_structure',
        rawPreserved: true,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount: 0,
      },
    };
  }

  const rawSchemaVersion = parsedUnknown.schemaVersion;
  if (rawSchemaVersion !== undefined) {
    if (
      typeof rawSchemaVersion !== 'number' ||
      !Number.isInteger(rawSchemaVersion) ||
      rawSchemaVersion < 1 ||
      rawSchemaVersion > CURRENT_STORAGE_SCHEMA_VERSION
    ) {
      return {
        state: fallback,
        migratedFromLegacy: false,
        health: {
          mode: 'corrupt',
          reason: 'unsupported_schema',
          rawPreserved: true,
          userAcknowledgedKeepUntouched: false,
          hasSessionOnlyChanges: false,
          skippedEntriesCount: 0,
        },
      };
    }
  }

  const hasValidPrefsObject =
    parsedUnknown.preferences === undefined ||
    isPlainRecord(parsedUnknown.preferences);
  const remindersResult = parseRemindersList(parsedUnknown.reminders);
  const occurrencesResult = parseOccurrencesList(parsedUnknown.occurrences);
  const draftResult = parseDraftReminder(parsedUnknown.draftReminder);

  if (
    !hasValidPrefsObject ||
    remindersResult.malformedCollection ||
    occurrencesResult.malformedCollection
  ) {
    return {
      state: fallback,
      migratedFromLegacy: false,
      health: {
        mode: 'corrupt',
        reason: 'corrupt_structure',
        rawPreserved: true,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount:
          remindersResult.skippedCount + occurrencesResult.skippedCount,
      },
    };
  }

  const rawPrefs = isPlainRecord(parsedUnknown.preferences)
    ? parsedUnknown.preferences
    : {};
  preservedUnknownFields = {
    root: extractUnknownFields(parsedUnknown, KNOWN_ROOT_KEYS),
    preferences: extractUnknownFields(rawPrefs, KNOWN_PREF_KEYS),
    remindersById: remindersResult.extrasById,
    occurrencesById: occurrencesResult.extrasById,
    draft: draftResult.extras,
  };

  const alertedOccurrences = Array.isArray(parsedUnknown.alertedOccurrences)
    ? Array.from(
        new Set(
          parsedUnknown.alertedOccurrences.filter(
            (item): item is string =>
              typeof item === 'string' && item.trim().length > 0,
          ),
        ),
      ).slice(-200)
    : [];

  const now = new Date();
  const hasExplicitOccurrences = Array.isArray(parsedUnknown.occurrences);
  const initialOccurrences = hasExplicitOccurrences
    ? occurrencesResult.items
    : migrateLegacyRemindersToOccurrences(remindersResult.items, now);
  const { occurrences } = syncOccurrences({
    reminders: remindersResult.items,
    occurrences: initialOccurrences,
    alertedOccurrences,
    now,
  });

  const lastSavedReminderId =
    typeof parsedUnknown.lastSavedReminderId === 'string' &&
    remindersResult.items.some((r) => r.id === parsedUnknown.lastSavedReminderId)
      ? parsedUnknown.lastSavedReminderId
      : null;

  const nextState: DawaDostLocalState = {
    preferences: {
      language: rawPrefs.language === 'hi' ? 'hi' : 'en',
      memberDisplayName:
        typeof rawPrefs.memberDisplayName === 'string'
          ? rawPrefs.memberDisplayName
          : fallback.preferences.memberDisplayName,
      spokenPromptsEnabled:
        typeof rawPrefs.spokenPromptsEnabled === 'boolean'
          ? rawPrefs.spokenPromptsEnabled
          : fallback.preferences.spokenPromptsEnabled,
      notificationsEnabled:
        typeof rawPrefs.notificationsEnabled === 'boolean'
          ? rawPrefs.notificationsEnabled
          : fallback.preferences.notificationsEnabled,
      hideDetails:
        typeof rawPrefs.hideDetails === 'boolean'
          ? rawPrefs.hideDetails
          : fallback.preferences.hideDetails,
    },
    reminders: remindersResult.items,
    occurrences,
    alertedOccurrences,
    selectedInputMethod:
      parsedUnknown.selectedInputMethod === 'voice' ||
      parsedUnknown.selectedInputMethod === 'type'
        ? parsedUnknown.selectedInputMethod
        : null,
    draftReminder: draftResult.value,
    lastSavedReminderId,
  };

  const totalSkipped =
    remindersResult.skippedCount +
    occurrencesResult.skippedCount +
    (draftResult.invalid ? 1 : 0);

  if (totalSkipped > 0) {
    return {
      state: nextState,
      migratedFromLegacy: false,
      health: {
        mode: 'corrupt',
        reason: 'partial_invalid',
        rawPreserved: true,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: false,
        skippedEntriesCount: totalSkipped,
      },
    };
  }

  return {
    state: nextState,
    migratedFromLegacy:
      rawSchemaVersion === undefined || !hasExplicitOccurrences,
    health: createHealthyStorageStatus(),
  };
}

export function loadLocalState(): DawaDostLocalState {
  return loadLocalStateWithStatus().state;
}

/**
 * Serializes versioned state while preserving any unknown fields from prior compatible reads,
 * and returns exact write status so the UI never displays "Saved" after a failed write.
 */
export function saveLocalState(state: DawaDostLocalState): StorageWriteResult {
  if (typeof window === 'undefined') {
    return { ok: false, issue: 'unavailable' };
  }

  try {
    const storage = window.localStorage;
    if (!storage || typeof storage.setItem !== 'function') {
      return { ok: false, issue: 'unavailable' };
    }

    const activeReminderIds = new Set(state.reminders.map((r) => r.id));
    for (const id of preservedUnknownFields.remindersById.keys()) {
      if (!activeReminderIds.has(id)) {
        preservedUnknownFields.remindersById.delete(id);
      }
    }
    const activeOccIds = new Set(state.occurrences.map((o) => o.id));
    for (const id of preservedUnknownFields.occurrencesById.keys()) {
      if (!activeOccIds.has(id)) {
        preservedUnknownFields.occurrencesById.delete(id);
      }
    }

    const payload: Record<string, unknown> = {
      ...preservedUnknownFields.root,
      schemaVersion: CURRENT_STORAGE_SCHEMA_VERSION,
      preferences: {
        ...preservedUnknownFields.preferences,
        ...state.preferences,
      },
      reminders: state.reminders.map((r) => ({
        ...(preservedUnknownFields.remindersById.get(r.id) ?? {}),
        ...r,
      })),
      occurrences: state.occurrences.map((o) => ({
        ...(preservedUnknownFields.occurrencesById.get(o.id) ?? {}),
        ...o,
      })),
      alertedOccurrences: state.alertedOccurrences,
      selectedInputMethod: state.selectedInputMethod,
      draftReminder: state.draftReminder
        ? {
            ...preservedUnknownFields.draft,
            ...state.draftReminder,
          }
        : null,
      lastSavedReminderId: state.lastSavedReminderId,
    };

    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, issue: null };
  } catch (err) {
    return {
      ok: false,
      issue: isQuotaExceededError(err) ? 'full' : 'unavailable',
    };
  }
}

export function resetLocalState(): DawaDostLocalState {
  const fresh = createInitialDemoState();
  resetPreservedUnknownFields();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully.
    }
  }
  return fresh;
}

/**
 * Removes stored prototype data from this browser and verifies whether browser storage is clean.
 */
export function clearLocalStateWithStatus(): StorageLoadResult {
  resetPreservedUnknownFields();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      return {
        state: createFirstUseState(),
        migratedFromLegacy: false,
        health: {
          mode: 'unavailable',
          reason: isQuotaExceededError(err) ? 'full' : 'unavailable',
          rawPreserved: false,
          userAcknowledgedKeepUntouched: false,
          hasSessionOnlyChanges: true,
          skippedEntriesCount: 0,
        },
      };
    }
  }

  const probe = probeLocalStorageWritable();
  return {
    state: createFirstUseState(),
    migratedFromLegacy: false,
    health: probe.ok
      ? createHealthyStorageStatus()
      : {
          mode: probe.issue === 'full' ? 'full' : 'unavailable',
          reason: probe.issue ?? 'unavailable',
          rawPreserved: false,
          userAcknowledgedKeepUntouched: false,
          hasSessionOnlyChanges: false,
          skippedEntriesCount: 0,
        },
  };
}

/**
 * Removes all locally saved demo profile, reminder, and preference data
 * and returns a clean first-use state without pre-populated reminders or profile.
 */
export function clearLocalState(): DawaDostLocalState {
  return clearLocalStateWithStatus().state;
}
