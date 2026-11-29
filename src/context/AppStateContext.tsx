import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEMO_PROFILE_NAME,
  DEMO_SCENARIO_REMINDER,
  isDemoProfileName,
  isDemoReminder,
} from '../data/demoData';
import {
  type StorageFailureReason,
  type StorageHealthState,
  type StorageLoadResult,
  clearLocalStateWithStatus,
  createHealthyStorageStatus,
  loadLocalStateWithStatus,
  resetLocalState,
  saveLocalState,
} from '../lib/storage';
import {
  getEffectiveOccurrenceDueTime24,
  getLocalDateKey,
  getMinutesOfDay,
} from '../lib/dueMonitor';
import {
  buildOccurrenceAlertKey,
  reconcileOccurrencesAfterReminderEdit,
  resolveTargetOccurrence,
  syncOccurrences,
} from '../lib/occurrences';
import {
  areRepeatSchedulesEqual,
  parseReminderRepeat,
} from '../lib/repeat';
import {
  cancelBrowserSpeech,
  findPreferredSpeechVoice,
  getSpeechOutputLang,
  isSpeechOutputSupported,
  type SpeechOutputStatus,
} from '../lib/speechOutput';
import {
  addDaysToDateKey,
  formatCurrentTime12Hour,
  getLocalTodayDateKey,
  isValidDateKey,
  timeToMinutes,
} from '../lib/time';
import type {
  AppLanguage,
  DawaDostLocalState,
  DraftReminder,
  Reminder,
  ReminderInputMethod,
  ReminderRepeatSchedule,
} from '../types/reminder';

export interface CreateReminderInput {
  medicineName: string;
  doseText: string;
  scheduledDate: string;
  scheduledTime: string;
  repeat: ReminderRepeatSchedule;
  sourceMethod: ReminderInputMethod;
}

export interface UpdateReminderInput {
  medicineName: string;
  doseText: string;
  scheduledDate: string;
  scheduledTime: string;
  repeat: ReminderRepeatSchedule;
  sourceMethod?: ReminderInputMethod;
}

export interface PersistMutationResult {
  persisted: boolean;
  issue: StorageFailureReason | null;
}

export interface ReminderMutationResult extends PersistMutationResult {
  reminder: Reminder;
}

export interface UpdateReminderResult extends PersistMutationResult {
  reminder: Reminder | null;
}

interface AppStateContextValue {
  state: DawaDostLocalState;
  storageHealth: StorageHealthState;
  currentNow: Date;
  speechStatus: SpeechOutputStatus;
  isSpeechSupported: boolean;
  speakText: (text: string) => boolean;
  stopSpeaking: () => void;
  muteSpokenPrompts: () => void;
  unmuteSpokenPrompts: () => void;
  clearSpeechStatus: () => void;
  toggleLanguage: () => void;
  setLanguage: (lang: AppLanguage) => void;
  caregiverNameDraft: string | null;
  setCaregiverNameDraft: (name: string | null) => void;
  setMemberDisplayName: (displayName: string) => void;
  setSpokenPromptsEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setHideDetails: (enabled: boolean) => void;
  toggleHideDetails: () => void;
  markOccurrenceAlerted: (occurrenceKey: string) => void;
  setSelectedInputMethod: (method: ReminderInputMethod) => void;
  setDraftReminder: (draft: DraftReminder | null) => void;
  addReminder: (input: CreateReminderInput) => ReminderMutationResult;
  updateReminder: (
    reminderId: string,
    input: UpdateReminderInput,
  ) => UpdateReminderResult;
  toggleReminderSchedule: (reminderId: string) => PersistMutationResult;
  removeReminder: (reminderId: string) => PersistMutationResult;
  markOccurrenceTaken: (occurrenceId: string) => PersistMutationResult;
  deferOccurrence: (
    occurrenceId: string,
    newTime24: string,
    newDateKey?: string,
  ) => PersistMutationResult;
  markReminderTaken: (reminderId: string) => PersistMutationResult;
  deferReminder: (
    reminderId: string,
    newTime24: string,
    newDateKey?: string,
  ) => PersistMutationResult;
  syncScheduleOccurrences: (options?: {
    now?: Date;
    cutoffMinutes?: number;
    isDueFlowRoute?: boolean;
  }) => void;
  loadDemoScenario: () => PersistMutationResult;
  resetDemoScenario: () => PersistMutationResult;
  resetDemoData: () => PersistMutationResult;
  clearDemoData: () => StorageHealthState;
  keepExistingStorageUntouched: () => void;
  retryPersistStorage: () => PersistMutationResult;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const initialLoadRef = useRef<StorageLoadResult | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadLocalStateWithStatus();
  }

  const [state, setState] = useState<DawaDostLocalState>(
    () => initialLoadRef.current!.state,
  );
  const [storageHealth, setStorageHealth] = useState<StorageHealthState>(
    () => initialLoadRef.current!.health,
  );
  const [currentNow, setCurrentNow] = useState<Date>(() => new Date());
  const [speechStatus, setSpeechStatus] = useState<SpeechOutputStatus>('idle');
  const [caregiverNameDraft, setCaregiverNameDraft] = useState<string | null>(
    null,
  );
  const stateRef = useRef<DawaDostLocalState>(state);
  const storageHealthRef = useRef<StorageHealthState>(storageHealth);
  const migratedOnceRef = useRef(false);
  const speechTokenRef = useRef(0);

  const applyStorageHealth = useCallback((nextHealth: StorageHealthState) => {
    storageHealthRef.current = nextHealth;
    setStorageHealth(nextHealth);
  }, []);

  const commitState = useCallback(
    (
      updater: (prev: DawaDostLocalState) => DawaDostLocalState,
    ): PersistMutationResult => {
      const prev = stateRef.current;
      const next = updater(prev);
      const currentHealth = storageHealthRef.current;

      if (next === prev) {
        return {
          persisted:
            currentHealth.mode === 'ok' && !currentHealth.hasSessionOnlyChanges,
          issue:
            currentHealth.mode === 'ok' ? null : currentHealth.reason,
        };
      }

      stateRef.current = next;
      setState(next);

      if (currentHealth.mode === 'corrupt' && currentHealth.rawPreserved) {
        applyStorageHealth({
          ...currentHealth,
          hasSessionOnlyChanges: true,
        });
        return {
          persisted: false,
          issue: currentHealth.reason ?? 'corrupt_structure',
        };
      }

      const write = saveLocalState(next);
      if (write.ok) {
        if (
          currentHealth.mode !== 'ok' ||
          currentHealth.hasSessionOnlyChanges ||
          currentHealth.reason !== null ||
          currentHealth.rawPreserved
        ) {
          applyStorageHealth(createHealthyStorageStatus());
        }
        return {
          persisted: true,
          issue: null,
        };
      }

      const failureReason: StorageFailureReason = write.issue ?? 'unavailable';
      applyStorageHealth({
        mode: write.issue === 'full' ? 'full' : 'unavailable',
        reason: failureReason,
        rawPreserved: false,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: true,
        skippedEntriesCount: currentHealth.skippedEntriesCount,
      });
      return {
        persisted: false,
        issue: failureReason,
      };
    },
    [applyStorageHealth],
  );

  const stopSpeaking = useCallback(() => {
    speechTokenRef.current += 1;
    cancelBrowserSpeech();
    setSpeechStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
  }, []);

  const clearSpeechStatus = useCallback(() => {
    setSpeechStatus('idle');
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = state.preferences.language;
    }
  }, [state.preferences.language]);

  useEffect(() => {
    if (!state.preferences.spokenPromptsEnabled) {
      stopSpeaking();
    }
  }, [state.preferences.spokenPromptsEnabled, stopSpeaking]);

  useEffect(() => {
    if (
      migratedOnceRef.current ||
      !initialLoadRef.current?.migratedFromLegacy ||
      storageHealthRef.current.mode !== 'ok'
    ) {
      return;
    }
    migratedOnceRef.current = true;
    const write = saveLocalState(stateRef.current);
    if (!write.ok) {
      const reason: StorageFailureReason = write.issue ?? 'unavailable';
      applyStorageHealth({
        mode: write.issue === 'full' ? 'full' : 'unavailable',
        reason,
        rawPreserved: false,
        userAcknowledgedKeepUntouched: false,
        hasSessionOnlyChanges: true,
        skippedEntriesCount: 0,
      });
    }
  }, [applyStorageHealth]);

  const setLanguage = useCallback(
    (language: AppLanguage) => {
      stopSpeaking();
      commitState((prev) =>
        prev.preferences.language === language
          ? prev
          : {
              ...prev,
              preferences: {
                ...prev.preferences,
                language,
              },
            },
      );
    },
    [commitState, stopSpeaking],
  );

  const toggleLanguage = useCallback(() => {
    stopSpeaking();
    commitState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        language: prev.preferences.language === 'en' ? 'hi' : 'en',
      },
    }));
  }, [commitState, stopSpeaking]);

  const setSpokenPromptsEnabled = useCallback(
    (spokenPromptsEnabled: boolean) => {
      if (!spokenPromptsEnabled) {
        stopSpeaking();
      } else {
        setSpeechStatus('idle');
      }
      commitState((prev) =>
        prev.preferences.spokenPromptsEnabled === spokenPromptsEnabled
          ? prev
          : {
              ...prev,
              preferences: {
                ...prev.preferences,
                spokenPromptsEnabled,
              },
            },
      );
    },
    [commitState, stopSpeaking],
  );

  const setNotificationsEnabled = useCallback(
    (notificationsEnabled: boolean) => {
      commitState((prev) =>
        prev.preferences.notificationsEnabled === notificationsEnabled
          ? prev
          : {
              ...prev,
              preferences: {
                ...prev.preferences,
                notificationsEnabled,
              },
            },
      );
    },
    [commitState],
  );

  const setHideDetails = useCallback(
    (hideDetails: boolean) => {
      if (hideDetails) {
        stopSpeaking();
      }
      commitState((prev) =>
        prev.preferences.hideDetails === hideDetails
          ? prev
          : {
              ...prev,
              preferences: {
                ...prev.preferences,
                hideDetails,
              },
            },
      );
    },
    [commitState, stopSpeaking],
  );

  const toggleHideDetails = useCallback(() => {
    commitState((prev) => {
      const nextHideDetails = !prev.preferences.hideDetails;
      if (nextHideDetails) {
        stopSpeaking();
      }
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          hideDetails: nextHideDetails,
        },
      };
    });
  }, [commitState, stopSpeaking]);

  const setMemberDisplayName = useCallback(
    (displayName: string) => {
      const cleaned = displayName.trim();
      setCaregiverNameDraft(null);
      commitState((prev) =>
        prev.preferences.memberDisplayName === cleaned
          ? prev
          : {
              ...prev,
              preferences: {
                ...prev.preferences,
                memberDisplayName: cleaned,
              },
            },
      );
    },
    [commitState],
  );

  const markOccurrenceAlerted = useCallback(
    (occurrenceKey: string) => {
      commitState((prev) => {
        if (prev.alertedOccurrences.includes(occurrenceKey)) {
          return prev;
        }
        return {
          ...prev,
          alertedOccurrences: [
            ...prev.alertedOccurrences,
            occurrenceKey,
          ].slice(-200),
        };
      });
    },
    [commitState],
  );

  const speakText = useCallback(
    (text: string): boolean => {
      if (!state.preferences.spokenPromptsEnabled) {
        return false;
      }
      const trimmed = text.trim();
      if (!trimmed) {
        return false;
      }
      if (!isSpeechOutputSupported()) {
        setSpeechStatus('unsupported');
        return false;
      }

      const myToken = speechTokenRef.current + 1;
      speechTokenRef.current = myToken;
      cancelBrowserSpeech();

      try {
        const utterance = new SpeechSynthesisUtterance(trimmed);
        utterance.lang = getSpeechOutputLang(state.preferences.language);
        const preferredVoice = findPreferredSpeechVoice(
          state.preferences.language,
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        utterance.onend = () => {
          if (speechTokenRef.current === myToken) {
            setSpeechStatus('idle');
          }
        };
        utterance.onerror = (event) => {
          if (speechTokenRef.current !== myToken) return;
          const errCode = (event as { error?: string } | undefined)?.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            setSpeechStatus('idle');
          } else {
            setSpeechStatus('error');
          }
        };

        setSpeechStatus('speaking');
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        if (speechTokenRef.current === myToken) {
          setSpeechStatus('error');
        }
        return false;
      }
    },
    [state.preferences.language, state.preferences.spokenPromptsEnabled],
  );

  const muteSpokenPrompts = useCallback(() => {
    stopSpeaking();
    setSpokenPromptsEnabled(false);
  }, [setSpokenPromptsEnabled, stopSpeaking]);

  const unmuteSpokenPrompts = useCallback(() => {
    setSpeechStatus('idle');
    setSpokenPromptsEnabled(true);
  }, [setSpokenPromptsEnabled]);

  const setSelectedInputMethod = useCallback(
    (selectedInputMethod: ReminderInputMethod) => {
      commitState((prev) =>
        prev.selectedInputMethod === selectedInputMethod
          ? prev
          : {
              ...prev,
              selectedInputMethod,
            },
      );
    },
    [commitState],
  );

  const setDraftReminder = useCallback(
    (draftReminder: DraftReminder | null) => {
      commitState((prev) => ({
        ...prev,
        draftReminder,
      }));
    },
    [commitState],
  );

  const addReminder = useCallback(
    (input: CreateReminderInput): ReminderMutationResult => {
      const now = new Date();
      const normalizedRepeat = parseReminderRepeat(input.repeat);
      const newReminder: Reminder = {
        id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        medicineName: input.medicineName.trim(),
        doseText: input.doseText.trim(),
        scheduledDate: input.scheduledDate.trim(),
        scheduledTime: input.scheduledTime,
        repeat: normalizedRepeat,
        scheduleState: 'active',
        origin: 'user',
        sourceLabel:
          input.sourceMethod === 'voice' ? 'Entered by voice' : 'Entered by you',
      };

      const persistence = commitState((prev) => {
        const nextReminders = [...prev.reminders, newReminder];
        const { occurrences } = syncOccurrences({
          reminders: nextReminders,
          occurrences: prev.occurrences,
          alertedOccurrences: prev.alertedOccurrences,
          now,
        });

        return {
          ...prev,
          reminders: nextReminders,
          occurrences,
          draftReminder: null,
          lastSavedReminderId: newReminder.id,
        };
      });

      return {
        reminder: newReminder,
        persisted: persistence.persisted,
        issue: persistence.issue,
      };
    },
    [commitState],
  );

  const updateReminder = useCallback(
    (reminderId: string, input: UpdateReminderInput): UpdateReminderResult => {
      const now = new Date();
      const todayKey = getLocalTodayDateKey(now);
      const currentMinutes = getMinutesOfDay(now);
      const normalizedRepeat = parseReminderRepeat(input.repeat);
      const normalizedDate = input.scheduledDate.trim();
      const nextMedicineName = input.medicineName.trim();
      const nextDoseText = input.doseText.trim();

      const buildUpdatedReminder = (existing: Reminder): Reminder => {
        const shouldDeferStartToTomorrow =
          normalizedRepeat.type !== 'once' &&
          normalizedDate <= todayKey &&
          timeToMinutes(input.scheduledTime) <= currentMinutes;

        return {
          ...existing,
          id: existing.id,
          scheduleState: existing.scheduleState,
          medicineName: nextMedicineName,
          doseText: nextDoseText,
          scheduledDate: normalizedDate,
          occurrencesFromDate: shouldDeferStartToTomorrow
            ? addDaysToDateKey(todayKey, 1)
            : undefined,
          scheduledTime: input.scheduledTime,
          repeat: normalizedRepeat,
        };
      };

      let updatedResult: Reminder | null = null;
      const persistence = commitState((prev) => {
        const existing = prev.reminders.find((item) => item.id === reminderId);
        if (!existing) return prev;

        const updated = buildUpdatedReminder(existing);
        updatedResult = updated;

        const scheduleChanged =
          normalizedDate !== (existing.scheduledDate ?? '') ||
          input.scheduledTime !== existing.scheduledTime ||
          !areRepeatSchedulesEqual(normalizedRepeat, existing.repeat);
        const nameOrDoseChanged =
          nextMedicineName !== existing.medicineName ||
          nextDoseText !== existing.doseText;

        const nextReminders = prev.reminders.map((item) =>
          item.id === reminderId ? updated : item,
        );
        const reconciled = reconcileOccurrencesAfterReminderEdit(
          prev.occurrences,
          updated,
          { scheduleChanged, nameOrDoseChanged },
          now,
        );
        const retainedOccurrenceIds = new Set(reconciled.map((o) => o.id));
        const { occurrences } = syncOccurrences({
          reminders: nextReminders,
          occurrences: reconciled,
          alertedOccurrences: prev.alertedOccurrences,
          now,
        });

        const nextAlertedOccurrences = scheduleChanged
          ? prev.alertedOccurrences.filter((alertKey) => {
              if (!alertKey.startsWith(`${reminderId}::`)) return true;
              const lastColonGroup = alertKey.lastIndexOf('::');
              const occIdPart =
                lastColonGroup > 0 ? alertKey.slice(0, lastColonGroup) : '';
              return retainedOccurrenceIds.has(occIdPart);
            })
          : prev.alertedOccurrences;

        return {
          ...prev,
          reminders: nextReminders,
          occurrences,
          alertedOccurrences: nextAlertedOccurrences,
          draftReminder: null,
          lastSavedReminderId: existing.id,
        };
      });

      return {
        reminder: updatedResult,
        persisted: persistence.persisted,
        issue: persistence.issue,
      };
    },
    [commitState],
  );

  const toggleReminderSchedule = useCallback(
    (reminderId: string): PersistMutationResult => {
      const now = new Date();
      return commitState((prev) => {
        const target = prev.reminders.find((item) => item.id === reminderId);
        if (!target) return prev;

        const nextScheduleState =
          target.scheduleState === 'paused' ? 'active' : 'paused';
        const updatedReminder: Reminder = {
          ...target,
          scheduleState: nextScheduleState,
        };
        const nextReminders = prev.reminders.map((item) =>
          item.id === reminderId ? updatedReminder : item,
        );

        let nextAlertedOccurrences = prev.alertedOccurrences;
        const synced = syncOccurrences({
          reminders: nextReminders,
          occurrences: prev.occurrences,
          alertedOccurrences: nextAlertedOccurrences,
          now,
        });

        if (nextScheduleState === 'active') {
          const todayKey = getLocalDateKey(now);
          const todayOcc = synced.occurrences.find(
            (occ) =>
              occ.reminderId === reminderId && occ.scheduledDate === todayKey,
          );
          if (todayOcc) {
            const effectiveTime = getEffectiveOccurrenceDueTime24(
              todayOcc,
              updatedReminder,
              now,
            );
            if (
              effectiveTime &&
              timeToMinutes(effectiveTime) < getMinutesOfDay(now)
            ) {
              const passedKey = buildOccurrenceAlertKey(
                todayOcc.id,
                effectiveTime,
              );
              if (!nextAlertedOccurrences.includes(passedKey)) {
                nextAlertedOccurrences = [
                  ...nextAlertedOccurrences,
                  passedKey,
                ].slice(-200);
              }
            }
          }
        }

        return {
          ...prev,
          reminders: nextReminders,
          occurrences: synced.occurrences,
          alertedOccurrences: nextAlertedOccurrences,
        };
      });
    },
    [commitState],
  );

  const removeReminder = useCallback(
    (reminderId: string): PersistMutationResult => {
      return commitState((prev) => {
        if (!prev.reminders.some((item) => item.id === reminderId)) return prev;

        return {
          ...prev,
          reminders: prev.reminders.filter((item) => item.id !== reminderId),
          occurrences: prev.occurrences.filter(
            (occ) => occ.reminderId !== reminderId,
          ),
          alertedOccurrences: prev.alertedOccurrences.filter(
            (key) => !key.startsWith(`${reminderId}::`),
          ),
          lastSavedReminderId:
            prev.lastSavedReminderId === reminderId
              ? null
              : prev.lastSavedReminderId,
          draftReminder:
            prev.draftReminder?.editingReminderId === reminderId
              ? null
              : prev.draftReminder,
        };
      });
    },
    [commitState],
  );

  const markOccurrenceTaken = useCallback(
    (occurrenceId: string): PersistMutationResult => {
      const now = new Date();
      const timestamp = formatCurrentTime12Hour(now);
      const dateKey = getLocalDateKey(now);
      return commitState((prev) => {
        const target = prev.occurrences.find(
          (item) => item.id === occurrenceId,
        );
        if (!target) return prev;
        if (target.responseStatus === 'taken' && target.respondedAt) {
          return prev;
        }

        return {
          ...prev,
          occurrences: prev.occurrences.map((item) =>
            item.id === occurrenceId
              ? {
                  ...item,
                  responseStatus: 'taken',
                  respondedAt:
                    item.responseStatus === 'taken' && item.respondedAt
                      ? item.respondedAt
                      : timestamp,
                  respondedDateKey:
                    item.responseStatus === 'taken' && item.respondedDateKey
                      ? item.respondedDateKey
                      : dateKey,
                }
              : item,
          ),
        };
      });
    },
    [commitState],
  );

  const deferOccurrence = useCallback(
    (
      occurrenceId: string,
      newTime24: string,
      newDateKey?: string,
    ): PersistMutationResult => {
      const now = new Date();
      const timestamp = formatCurrentTime12Hour(now);
      const dateKey = getLocalDateKey(now);
      return commitState((prev) => {
        const target = prev.occurrences.find(
          (item) => item.id === occurrenceId,
        );
        if (!target) return prev;

        const resolvedSnoozeDate =
          newDateKey && isValidDateKey(newDateKey)
            ? newDateKey.trim()
            : target.snoozedDate ?? target.scheduledDate;

        return {
          ...prev,
          occurrences: prev.occurrences.map((item) =>
            item.id === occurrenceId
              ? {
                  ...item,
                  responseStatus: 'snoozed',
                  snoozedDate: resolvedSnoozeDate,
                  snoozedUntil: newTime24,
                  respondedAt: timestamp,
                  respondedDateKey: dateKey,
                }
              : item,
          ),
          alertedOccurrences: prev.alertedOccurrences.filter(
            (key) => !key.startsWith(`${occurrenceId}::`),
          ),
        };
      });
    },
    [commitState],
  );

  const markReminderTaken = useCallback(
    (reminderId: string): PersistMutationResult => {
      const current = stateRef.current;
      const resolved = resolveTargetOccurrence(
        current.occurrences,
        current.reminders,
        { reminderId },
      );
      if (resolved) {
        return markOccurrenceTaken(resolved.occurrence.id);
      }
      return {
        persisted:
          storageHealthRef.current.mode === 'ok' &&
          !storageHealthRef.current.hasSessionOnlyChanges,
        issue:
          storageHealthRef.current.mode === 'ok'
            ? null
            : storageHealthRef.current.reason,
      };
    },
    [markOccurrenceTaken],
  );

  const deferReminder = useCallback(
    (
      reminderId: string,
      newTime24: string,
      newDateKey?: string,
    ): PersistMutationResult => {
      const current = stateRef.current;
      const resolved = resolveTargetOccurrence(
        current.occurrences,
        current.reminders,
        { reminderId },
      );
      if (resolved) {
        return deferOccurrence(resolved.occurrence.id, newTime24, newDateKey);
      }
      return {
        persisted:
          storageHealthRef.current.mode === 'ok' &&
          !storageHealthRef.current.hasSessionOnlyChanges,
        issue:
          storageHealthRef.current.mode === 'ok'
            ? null
            : storageHealthRef.current.reason,
      };
    },
    [deferOccurrence],
  );

  const syncScheduleOccurrences = useCallback(
    (options?: {
      now?: Date;
      cutoffMinutes?: number;
      isDueFlowRoute?: boolean;
    }) => {
      const now = options?.now ?? new Date();
      setCurrentNow((prevNow) => {
        const prevKey = `${getLocalDateKey(prevNow)}-${getMinutesOfDay(prevNow)}`;
        const nextKey = `${getLocalDateKey(now)}-${getMinutesOfDay(now)}`;
        return prevKey === nextKey ? prevNow : now;
      });
      commitState((prev) => {
        const { occurrences, changed } = syncOccurrences({
          reminders: prev.reminders,
          occurrences: prev.occurrences,
          alertedOccurrences: prev.alertedOccurrences,
          now,
        });
        if (!changed) return prev;
        return {
          ...prev,
          occurrences,
        };
      });
    },
    [commitState],
  );

  const loadDemoScenario = useCallback((): PersistMutationResult => {
    const now = new Date();
    const todayKey = getLocalDateKey(now);
    return commitState((prev) => {
      if (prev.reminders.length > 0) return prev;
      const demoReminder: Reminder = {
        ...DEMO_SCENARIO_REMINDER,
        scheduledDate: todayKey,
      };
      const nextReminders = [demoReminder];
      const { occurrences } = syncOccurrences({
        reminders: nextReminders,
        occurrences: prev.occurrences,
        alertedOccurrences: prev.alertedOccurrences,
        now,
      });

      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          memberDisplayName: DEMO_PROFILE_NAME,
        },
        reminders: nextReminders,
        occurrences,
        alertedOccurrences: prev.alertedOccurrences.filter(
          (key) => !key.startsWith(`${DEMO_SCENARIO_REMINDER.id}::`),
        ),
        lastSavedReminderId: null,
      };
    });
  }, [commitState]);

  const resetDemoScenario = useCallback((): PersistMutationResult => {
    stopSpeaking();
    return commitState((prev) => {
      const removedDemoIds = new Set(
        prev.reminders.filter(isDemoReminder).map((item) => item.id),
      );
      const remainingReminders = prev.reminders.filter(
        (item) => !isDemoReminder(item),
      );
      const remainingOccurrences = prev.occurrences.filter(
        (occ) => !removedDemoIds.has(occ.reminderId),
      );
      const nextMemberDisplayName = isDemoProfileName(
        prev.preferences.memberDisplayName,
      )
        ? ''
        : prev.preferences.memberDisplayName;

      const shouldClearLastSaved =
        prev.lastSavedReminderId !== null &&
        removedDemoIds.has(prev.lastSavedReminderId);
      const shouldClearEditingDraft =
        Boolean(prev.draftReminder?.editingReminderId) &&
        removedDemoIds.has(prev.draftReminder!.editingReminderId!);

      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          memberDisplayName: nextMemberDisplayName,
        },
        reminders: remainingReminders,
        occurrences: remainingOccurrences,
        alertedOccurrences: prev.alertedOccurrences.filter((key) => {
          const [idPart] = key.split('::');
          return !idPart || !removedDemoIds.has(idPart);
        }),
        draftReminder: shouldClearEditingDraft ? null : prev.draftReminder,
        lastSavedReminderId: shouldClearLastSaved
          ? null
          : prev.lastSavedReminderId,
      };
    });
  }, [commitState, stopSpeaking]);

  const resetDemoData = useCallback((): PersistMutationResult => {
    stopSpeaking();
    const current = storageHealthRef.current;
    if (current.mode === 'corrupt' && current.rawPreserved) {
      return {
        persisted: false,
        issue: current.reason ?? 'corrupt_structure',
      };
    }
    return commitState(() => resetLocalState());
  }, [commitState, stopSpeaking]);

  const clearDemoData = useCallback((): StorageHealthState => {
    stopSpeaking();
    setCaregiverNameDraft(null);
    const cleared = clearLocalStateWithStatus();
    stateRef.current = cleared.state;
    setState(cleared.state);
    applyStorageHealth(cleared.health);
    return cleared.health;
  }, [applyStorageHealth, stopSpeaking]);

  const keepExistingStorageUntouched = useCallback(() => {
    const current = storageHealthRef.current;
    if (current.mode !== 'corrupt') return;
    applyStorageHealth({
      ...current,
      userAcknowledgedKeepUntouched: true,
    });
  }, [applyStorageHealth]);

  const retryPersistStorage = useCallback((): PersistMutationResult => {
    const current = storageHealthRef.current;
    if (current.mode === 'corrupt' && current.rawPreserved) {
      return {
        persisted: false,
        issue: current.reason ?? 'corrupt_structure',
      };
    }
    const write = saveLocalState(stateRef.current);
    if (write.ok) {
      applyStorageHealth(createHealthyStorageStatus());
      return {
        persisted: true,
        issue: null,
      };
    }
    const failureReason: StorageFailureReason = write.issue ?? 'unavailable';
    applyStorageHealth({
      mode: write.issue === 'full' ? 'full' : 'unavailable',
      reason: failureReason,
      rawPreserved: false,
      userAcknowledgedKeepUntouched: false,
      hasSessionOnlyChanges: true,
      skippedEntriesCount: current.skippedEntriesCount,
    });
    return {
      persisted: false,
      issue: failureReason,
    };
  }, [applyStorageHealth]);

  return (
    <AppStateContext.Provider
      value={{
        state,
        storageHealth,
        currentNow,
        speechStatus,
        isSpeechSupported: isSpeechOutputSupported(),
        speakText,
        stopSpeaking,
        muteSpokenPrompts,
        unmuteSpokenPrompts,
        clearSpeechStatus,
        toggleLanguage,
        setLanguage,
        caregiverNameDraft,
        setCaregiverNameDraft,
        setMemberDisplayName,
        setSpokenPromptsEnabled,
        setNotificationsEnabled,
        setHideDetails,
        toggleHideDetails,
        markOccurrenceAlerted,
        setSelectedInputMethod,
        setDraftReminder,
        addReminder,
        updateReminder,
        toggleReminderSchedule,
        removeReminder,
        markOccurrenceTaken,
        deferOccurrence,
        markReminderTaken,
        deferReminder,
        syncScheduleOccurrences,
        loadDemoScenario,
        resetDemoScenario,
        resetDemoData,
        clearDemoData,
        keepExistingStorageUntouched,
        retryPersistStorage,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
