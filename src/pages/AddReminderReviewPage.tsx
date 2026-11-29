import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ActionFeedbackBanner } from '../components/ActionFeedbackBanner';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FormField } from '../components/FormField';
import { Icon } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { RepeatScheduleField } from '../components/RepeatScheduleField';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { analyzeEditScheduleImpact } from '../lib/occurrences';
import {
  areRepeatSchedulesEqual,
  formatRepeatScheduleLabel,
  validateRepeatSelection,
} from '../lib/repeat';
import {
  formatCurrentTime12Hour,
  formatDateKeyDisplay,
  formatTime12Hour,
  getLocalTodayDateKey,
  isDateInPast,
  isDateTimeInPast,
  isValidDateKey,
  parseExplicitTimeTo24Hour,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type {
  DraftReminder,
  DraftReminderRepeat,
  ReminderInputMethod,
} from '../types/reminder';

type FocusFieldKey =
  | 'medicineName'
  | 'doseText'
  | 'scheduledDate'
  | 'scheduledTimeText'
  | 'repeat';

interface ReviewLocationState {
  draftReminder?: DraftReminder;
  inputMethod?: ReminderInputMethod;
  focusField?: FocusFieldKey;
  fromReview?: boolean;
  fromTyped?: boolean;
  fromVoiceFallback?: boolean;
  returnTo?: string;
}

export function AddReminderReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    state,
    speechStatus,
    speakText,
    stopSpeaking,
    muteSpokenPrompts,
    unmuteSpokenPrompts,
    clearSpeechStatus,
    setDraftReminder,
    addReminder,
    updateReminder,
  } = useAppState();
  const { t, language } = useTranslation();

  const navState = (location.state as ReviewLocationState | null) ?? null;
  const queryMode = searchParams.get('mode');

  const isFreshTypeEntry =
    queryMode === 'type' &&
    navState?.inputMethod === 'type' &&
    !navState?.draftReminder;

  const initialDraft: DraftReminder | null = isFreshTypeEntry
    ? null
    : navState?.draftReminder ?? state.draftReminder;

  const editingReminderId = initialDraft?.editingReminderId;
  const isEditingExisting = Boolean(
    editingReminderId &&
      state.reminders.some((item) => item.id === editingReminderId),
  );

  const entryMethod: ReminderInputMethod =
    navState?.inputMethod ??
    (queryMode === 'voice' || queryMode === 'type'
      ? queryMode
      : initialDraft?.sourceMethod ?? state.selectedInputMethod ?? 'type');

  const initialDate =
    initialDraft?.scheduledDate && isValidDateKey(initialDraft.scheduledDate)
      ? initialDraft.scheduledDate.trim()
      : '';

  const initialTime24 =
    initialDraft?.scheduledTime24 ??
    parseExplicitTimeTo24Hour(initialDraft?.scheduledTimeText ?? '');

  const initialUnclearTimeNote =
    initialDraft?.scheduledTimeText &&
    initialDraft.scheduledTimeText.trim().length > 0 &&
    !initialTime24
      ? initialDraft.scheduledTimeText.trim()
      : '';

  const isLegacyMissingDate = isEditingExisting && !initialDate;

  const [medicineName, setMedicineName] = useState(
    () => initialDraft?.medicineName ?? '',
  );
  const [doseText, setDoseText] = useState(
    () => initialDraft?.doseText ?? '',
  );
  const [dateValue, setDateValue] = useState(() => initialDate);
  const [time24, setTime24] = useState(() => initialTime24);
  const [repeatDraft, setRepeatDraft] = useState<DraftReminderRepeat | undefined>(
    () => initialDraft?.repeat,
  );
  const [unclearTimeNote] = useState(() => initialUnclearTimeNote);

  const [touched, setTouched] = useState({
    medicineName: Boolean(initialDraft?.medicineName),
    doseText: Boolean(initialDraft?.doseText),
    dateValue: Boolean(isLegacyMissingDate || (initialDraft?.scheduledDateText && !initialDate)),
    time24: Boolean(initialUnclearTimeNote),
    repeat: false,
  });

  const [hasSubmittedInvalid, setHasSubmittedInvalid] = useState(false);
  const [confirmScheduleEditOpen, setConfirmScheduleEditOpen] = useState(false);
  const medicineInputRef = useRef<HTMLInputElement | null>(null);
  const doseInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatRadioRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatDayRef = useRef<HTMLInputElement | null>(null);
  const saveButtonRef = useRef<HTMLButtonElement | null>(null);

  const originalReminder =
    isEditingExisting && editingReminderId
      ? state.reminders.find((item) => item.id === editingReminderId) ?? null
      : null;

  const syncDraft = (
    nextMedicine: string,
    nextDose: string,
    nextDate: string,
    nextTime24: string,
    nextRepeat: DraftReminderRepeat | undefined,
  ) => {
    const cleanDate = nextDate.trim();
    setDraftReminder({
      editingReminderId: isEditingExisting ? editingReminderId : undefined,
      medicineName: nextMedicine,
      doseText: nextDose,
      scheduledDate: isValidDateKey(cleanDate) ? cleanDate : undefined,
      scheduledDateText: cleanDate || initialDraft?.scheduledDateText,
      scheduledTimeText:
        nextTime24 || initialDraft?.scheduledTimeText || '',
      scheduledTime24: nextTime24 || undefined,
      repeat: nextRepeat,
      sourceMethod: entryMethod,
    });
  };

  useEffect(() => {
    const focusTarget = navState?.focusField;
    if (focusTarget === 'doseText') {
      doseInputRef.current?.focus();
    } else if (focusTarget === 'scheduledDate' || isLegacyMissingDate) {
      dateInputRef.current?.focus();
    } else if (focusTarget === 'scheduledTimeText' || unclearTimeNote) {
      timeInputRef.current?.focus();
    } else if (focusTarget === 'repeat') {
      firstRepeatRadioRef.current?.focus();
    }
  }, [isLegacyMissingDate, navState?.focusField, unclearTimeNote]);

  useEffect(() => {
    clearSpeechStatus();
  }, [clearSpeechStatus]);

  const now = new Date();
  const todayLocalKey = getLocalTodayDateKey(now);
  const trimmedMedicine = medicineName.trim();
  const trimmedDose = doseText.trim();
  const trimmedDate = dateValue.trim();
  const trimmedTime24 = time24.trim();
  const validRepeat = validateRepeatSelection(repeatDraft);

  const isRecurringRepeat =
    repeatDraft?.type === 'daily' || repeatDraft?.type === 'weekly';

  const allowUnchangedPastRecurringStartDate = Boolean(
    isEditingExisting &&
      originalReminder &&
      isRecurringRepeat &&
      originalReminder.scheduledDate &&
      isValidDateKey(originalReminder.scheduledDate) &&
      originalReminder.scheduledDate < todayLocalKey &&
      trimmedDate === originalReminder.scheduledDate,
  );

  const isDateValid = isValidDateKey(trimmedDate);
  const isDatePast =
    isDateValid &&
    !allowUnchangedPastRecurringStartDate &&
    isDateInPast(trimmedDate, now);
  const isTimePastForDate =
    isDateValid &&
    !isDatePast &&
    !allowUnchangedPastRecurringStartDate &&
    Boolean(trimmedTime24) &&
    isDateTimeInPast(trimmedDate, trimmedTime24, now);

  const scheduleChanged = Boolean(
    originalReminder &&
      ((isDateValid && trimmedDate !== (originalReminder.scheduledDate ?? '')) ||
        (trimmedTime24 && trimmedTime24 !== originalReminder.scheduledTime) ||
        (validRepeat &&
          !areRepeatSchedulesEqual(validRepeat, originalReminder.repeat))),
  );

  const isFormValid = Boolean(
    trimmedMedicine &&
      trimmedDose &&
      isDateValid &&
      !isDatePast &&
      trimmedTime24 &&
      !isTimePastForDate &&
      validRepeat,
  );

  const displayMedicine = trimmedMedicine || t.addReview.missingMedicineBracket;
  const displayDose = trimmedDose || t.addReview.missingDoseBracket;
  const displayDate = isDateValid
    ? formatDateKeyDisplay(trimmedDate, language)
    : t.addReview.missingDateBracket;
  const displayTime = trimmedTime24
    ? formatTime12Hour(trimmedTime24)
    : t.addReview.missingTimeBracket;
  const displayRepeat = validRepeat
    ? formatRepeatScheduleLabel(validRepeat, t)
    : t.addReview.missingRepeatBracket;

  const summarySentence = t.addReview.heardSummary(
    displayMedicine,
    displayDose,
    displayDate,
    displayTime,
    displayRepeat,
  );

  const medicineError =
    touched.medicineName && !trimmedMedicine
      ? t.addReview.medicineMissingError
      : undefined;

  const doseError =
    touched.doseText && !trimmedDose ? t.addReview.doseMissingError : undefined;

  let dateError: string | undefined;
  if (touched.dateValue) {
    if (!trimmedDate) {
      dateError = t.addType.dateMissingError;
    } else if (!isDateValid) {
      dateError = t.addType.dateInvalidError;
    } else if (isDatePast) {
      dateError = t.addType.datePastError(
        formatDateKeyDisplay(todayLocalKey, language),
      );
    }
  }

  let timeError: string | undefined;
  if (touched.time24 || Boolean(unclearTimeNote)) {
    if (!trimmedTime24) {
      timeError = unclearTimeNote
        ? t.addReview.timeUnclearError(unclearTimeNote)
        : t.addReview.timeMissingError;
    } else if (isTimePastForDate) {
      timeError = t.addType.timePastForDateError(formatCurrentTime12Hour(now));
    }
  }

  const repeatError =
    touched.repeat && !validRepeat
      ? repeatDraft?.type === 'weekly'
        ? t.repeat.missingDaysError
        : t.repeat.missingRepeatError
      : undefined;

  const handleMedicineChange = (val: string) => {
    setMedicineName(val);
    setTouched((prev) => ({ ...prev, medicineName: true }));
    syncDraft(val, doseText, dateValue, time24, repeatDraft);
  };

  const handleDoseChange = (val: string) => {
    setDoseText(val);
    setTouched((prev) => ({ ...prev, doseText: true }));
    syncDraft(medicineName, val, dateValue, time24, repeatDraft);
  };

  const handleDateChange = (val: string) => {
    setDateValue(val);
    setTouched((prev) => ({ ...prev, dateValue: true }));
    syncDraft(medicineName, doseText, val, time24, repeatDraft);
  };

  const handleTimeChange = (val: string) => {
    setTime24(val);
    setTouched((prev) => ({ ...prev, time24: true }));
    syncDraft(medicineName, doseText, dateValue, val, repeatDraft);
  };

  const handleRepeatChange = (nextRepeat: DraftReminderRepeat) => {
    setRepeatDraft(nextRepeat);
    setTouched((prev) => ({ ...prev, repeat: true }));
    syncDraft(medicineName, doseText, dateValue, time24, nextRepeat);
  };

  const handleEditDetails = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollBehavior: ScrollBehavior = prefersReducedMotion
      ? 'auto'
      : 'smooth';

    if (!trimmedMedicine) {
      medicineInputRef.current?.focus();
      medicineInputRef.current?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
      return;
    }
    if (!trimmedDose) {
      doseInputRef.current?.focus();
      doseInputRef.current?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
      return;
    }
    if (!validRepeat) {
      const target =
        repeatDraft?.type === 'weekly'
          ? firstRepeatDayRef.current
          : firstRepeatRadioRef.current;
      target?.focus();
      target?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
      return;
    }
    if (!isDateValid || isDatePast) {
      dateInputRef.current?.focus();
      dateInputRef.current?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
      return;
    }
    if (!trimmedTime24 || isTimePastForDate) {
      timeInputRef.current?.focus();
      timeInputRef.current?.scrollIntoView({
        behavior: scrollBehavior,
        block: 'center',
      });
      return;
    }
    medicineInputRef.current?.focus();
    medicineInputRef.current?.scrollIntoView({
      behavior: scrollBehavior,
      block: 'center',
    });
  };

  const spokenPromptsEnabled = state.preferences.spokenPromptsEnabled;
  const isSpeakingNow = speechStatus === 'speaking';

  const handleReadAloud = () => {
    if (!spokenPromptsEnabled) {
      return;
    }
    if (isSpeakingNow) {
      stopSpeaking();
      return;
    }
    const spokenName = trimmedMedicine || t.addReview.missingMedicineSpoken;
    const spokenDose = trimmedDose || t.addReview.missingDoseSpoken;
    const spokenDate = isDateValid
      ? formatDateKeyDisplay(trimmedDate, language)
      : t.addReview.missingDateSpoken;
    const spokenTime = trimmedTime24
      ? formatTime12Hour(trimmedTime24)
      : t.addReview.missingTimeSpoken;
    const spokenRepeat = validRepeat
      ? formatRepeatScheduleLabel(validRepeat, t)
      : t.addReview.missingRepeatSpoken;
    speakText(
      t.addReview.heardSpoken(
        spokenName,
        spokenDose,
        spokenDate,
        spokenTime,
        spokenRepeat,
      ),
    );
  };

  const handleConfirmAndSave = (event: FormEvent) => {
    event.preventDefault();
    const freshNow = new Date();
    setTouched({
      medicineName: true,
      doseText: true,
      dateValue: true,
      time24: true,
      repeat: true,
    });
    if (!trimmedMedicine) {
      setHasSubmittedInvalid(true);
      medicineInputRef.current?.focus();
      return;
    }
    if (!trimmedDose) {
      setHasSubmittedInvalid(true);
      doseInputRef.current?.focus();
      return;
    }
    if (!validRepeat) {
      setHasSubmittedInvalid(true);
      if (repeatDraft?.type === 'weekly') {
        firstRepeatDayRef.current?.focus();
      } else {
        firstRepeatRadioRef.current?.focus();
      }
      return;
    }
    const unchangedPastRecurringStart = Boolean(
      isEditingExisting &&
        originalReminder &&
        (validRepeat.type === 'daily' || validRepeat.type === 'weekly') &&
        originalReminder.scheduledDate &&
        originalReminder.scheduledDate < getLocalTodayDateKey(freshNow) &&
        trimmedDate === originalReminder.scheduledDate,
    );

    if (
      !trimmedDate ||
      !isValidDateKey(trimmedDate) ||
      (!unchangedPastRecurringStart && isDateInPast(trimmedDate, freshNow))
    ) {
      setHasSubmittedInvalid(true);
      dateInputRef.current?.focus();
      return;
    }
    if (
      !trimmedTime24 ||
      (!unchangedPastRecurringStart &&
        isDateTimeInPast(trimmedDate, trimmedTime24, freshNow))
    ) {
      setHasSubmittedInvalid(true);
      timeInputRef.current?.focus();
      return;
    }

    setHasSubmittedInvalid(false);

    stopSpeaking();

    if (isEditingExisting && editingReminderId) {
      if (scheduleChanged && originalReminder) {
        setConfirmScheduleEditOpen(true);
        return;
      }

      const updated = updateReminder(editingReminderId, {
        medicineName: trimmedMedicine,
        doseText: doseText.trim(),
        scheduledDate: trimmedDate,
        scheduledTime: trimmedTime24,
        repeat: validRepeat,
        sourceMethod: entryMethod,
      });

      navigate(ROUTES.reminderSaved, {
        state: {
          savedReminder: updated.reminder ?? undefined,
          savedReminderId: editingReminderId,
          isEdit: true,
          persisted: updated.persisted,
          storageIssue: updated.issue,
        },
      });
      return;
    }

    const saved = addReminder({
      medicineName: trimmedMedicine,
      doseText: doseText.trim(),
      scheduledDate: trimmedDate,
      scheduledTime: trimmedTime24,
      repeat: validRepeat,
      sourceMethod: entryMethod,
    });

    navigate(ROUTES.reminderSaved, {
      state: {
        savedReminder: saved.reminder,
        savedReminderId: saved.reminder.id,
        persisted: saved.persisted,
        storageIssue: saved.issue,
      },
    });
  };

  const handleConfirmScheduleEdit = () => {
    if (!isEditingExisting || !editingReminderId || !validRepeat) {
      setConfirmScheduleEditOpen(false);
      return;
    }

    setConfirmScheduleEditOpen(false);
    const updated = updateReminder(editingReminderId, {
      medicineName: trimmedMedicine,
      doseText: doseText.trim(),
      scheduledDate: trimmedDate,
      scheduledTime: trimmedTime24,
      repeat: validRepeat,
      sourceMethod: entryMethod,
    });

    navigate(ROUTES.reminderSaved, {
      state: {
        savedReminder: updated.reminder ?? undefined,
        savedReminderId: editingReminderId,
        isEdit: true,
        persisted: updated.persisted,
        storageIssue: updated.issue,
      },
    });
  };

  const editImpact =
    isEditingExisting && originalReminder
      ? analyzeEditScheduleImpact({
          existingReminder: originalReminder,
          occurrences: state.occurrences,
          now,
        })
      : null;

  const previousEntryRoute =
    queryMode === 'edit'
      ? (navState?.returnTo ?? ROUTES.reminders)
      : entryMethod === 'voice'
        ? ROUTES.addVoice
        : navState?.fromVoiceFallback
          ? `${ROUTES.addType}?mode=voice-fallback`
          : ROUTES.addType;
  const previousBackAriaLabel =
    queryMode === 'edit'
      ? t.addReview.backToPreviousAria
      : entryMethod === 'voice'
        ? t.addReview.backToVoiceAria
        : t.addReview.backToTypedAria;

  const currentDraftForReturn: DraftReminder = {
    editingReminderId: isEditingExisting ? editingReminderId : undefined,
    medicineName,
    doseText,
    scheduledDate: isDateValid ? trimmedDate : undefined,
    scheduledDateText: dateValue || initialDraft?.scheduledDateText,
    scheduledTimeText: time24 || unclearTimeNote || '',
    scheduledTime24: time24 || undefined,
    repeat: repeatDraft,
    sourceMethod: entryMethod,
  };

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: previousEntryRoute,
        backLabel: t.common.back,
        backAriaLabel: previousBackAriaLabel,
        backState:
          queryMode === 'edit'
            ? undefined
            : {
                fromReview: true,
                fromVoice: Boolean(navState?.fromVoiceFallback),
                draftReminder: currentDraftForReturn,
              },
        onBackClick: () => {
          stopSpeaking();
          setDraftReminder(queryMode === 'edit' ? null : currentDraftForReturn);
        },
        stepCurrent: 3,
        stepTotal: 3,
      }}
    >
      <section className="flex flex-col gap-xs min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
            {t.addReview.heading}
          </h1>
          <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant">
            <Icon name="editNote" className="w-4 h-4 text-primary shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.addReview.userProvidedBadge}</span>
          </span>
        </div>
        <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
          {t.addReview.subtitle}
        </p>
      </section>

      {/* Read-back Confirmation Summary Card */}
      <section
        aria-label={t.addReview.summaryAria}
        className="w-full min-w-0 bg-primary-container/50 border border-primary/25 rounded-lg p-md sm:p-xl flex flex-col gap-md"
      >
        <p className="font-title text-title-lg text-on-primary-container [overflow-wrap:anywhere]">
          {summarySentence}
        </p>

        {isDateValid || validRepeat ? (
          <div className="flex flex-wrap items-center gap-xs min-w-0">
            {isDateValid ? (
              <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-lowest border border-primary/25 font-label text-label-sm text-on-primary-container">
                <Icon name="today" className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {isRecurringRepeat
                    ? t.addReview.startDateBadgeLabel
                    : t.addReview.dateBadgeLabel}
                  : {displayDate}
                </span>
              </span>
            ) : null}
            {validRepeat ? (
              <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-lowest border border-primary/25 font-label text-label-sm text-on-primary-container">
                <Icon name="repeat" className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {t.repeat.summaryBadgeLabel}: {displayRepeat}
                </span>
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-sm">
          {spokenPromptsEnabled ? (
            <>
              <button
                type="button"
                onClick={handleReadAloud}
                className={`inline-flex items-center gap-xs min-h-[44px] max-w-full px-md sm:px-lg py-sm rounded-md border font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                  isSpeakingNow
                    ? 'bg-secondary border-secondary text-on-secondary'
                    : 'bg-surface-container-lowest border-primary/30 text-primary hover:bg-surface-container-low'
                }`}
              >
                <Icon
                  name={isSpeakingNow ? 'close' : 'volumeUp'}
                  className="w-[18px] h-[18px] shrink-0"
                />
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {isSpeakingNow
                    ? t.addReview.stopReading
                    : t.addReview.readAloud}
                </span>
              </button>

              <button
                type="button"
                onClick={muteSpokenPrompts}
                className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant font-label text-label-md text-on-surface-variant hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">{t.addReview.muteAudio}</span>
              </button>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md sm:px-lg py-sm rounded-md border bg-surface-container-low border-outline-variant text-on-surface-variant font-label text-label-md">
                <Icon name="hearingDisabled" className="w-[18px] h-[18px] shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{t.addReview.readAloudOff}</span>
              </span>

              <button
                type="button"
                onClick={unmuteSpokenPrompts}
                className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant font-label text-label-md text-primary hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <Icon name="volumeUp" className="w-4 h-4 shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{t.addReview.unmuteAudio}</span>
              </button>
            </>
          )}
        </div>

        {isSpeakingNow ? (
          <p role="status" className="font-label text-label-sm text-secondary">
            {t.addReview.readingAloudStatus}
          </p>
        ) : speechStatus === 'unsupported' ? (
          <p
            role="status"
            className="font-body text-body-sm text-on-surface-variant"
          >
            {t.addReview.speechUnsupportedNotice}
          </p>
        ) : speechStatus === 'error' ? (
          <p
            role="status"
            className="font-body text-body-sm text-on-surface-variant"
          >
            {t.addReview.speechStartErrorNotice}
          </p>
        ) : !spokenPromptsEnabled ? (
          <p className="font-body text-body-sm text-on-surface-variant">
            {t.addReview.spokenPromptsOffNotice}
          </p>
        ) : (
          <p className="font-body text-body-sm text-on-primary-container">
            {t.addReview.readAloudHint}
          </p>
        )}
      </section>

      {/* Editable Form */}
      <form
        id="review-reminder-form"
        onSubmit={handleConfirmAndSave}
        className="flex flex-col gap-lg"
        noValidate
      >
        <ActionFeedbackBanner
          variant="error"
          message={hasSubmittedInvalid && !isFormValid ? t.common.formErrorSummary : ''}
        />

        {isLegacyMissingDate ? (
          <InfoAlert tone="info" icon="today">
            {t.addReview.legacyDateNotice}
          </InfoAlert>
        ) : null}

        {isEditingExisting && originalReminder?.scheduleState === 'paused' ? (
          <InfoAlert tone="info" icon="pause">
            {t.addReview.editingPausedNotice}
          </InfoAlert>
        ) : null}

        {isEditingExisting && scheduleChanged ? (
          <InfoAlert tone="info" icon="repeat">
            {t.addReview.editingScheduleChangeNotice}
          </InfoAlert>
        ) : null}

        <FormField
          inputRef={medicineInputRef}
          id="review-medicine-name"
          label={t.addReview.medicineLabel}
          placeholder={t.addReview.medicinePlaceholder}
          value={medicineName}
          onChange={(e) => handleMedicineChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, medicineName: true }))}
          error={medicineError}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />

        <FormField
          inputRef={doseInputRef}
          id="review-dose-text"
          label={t.addReview.doseLabel}
          placeholder={t.addReview.dosePlaceholder}
          value={doseText}
          onChange={(e) => handleDoseChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, doseText: true }))}
          hint={t.addReview.doseHint}
          error={doseError}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />

        <RepeatScheduleField
          idPrefix="review-repeat"
          value={repeatDraft}
          onChange={handleRepeatChange}
          onBlurField={() => setTouched((prev) => ({ ...prev, repeat: true }))}
          error={repeatError}
          firstRadioRef={firstRepeatRadioRef}
          firstDayRef={firstRepeatDayRef}
        />

        <FormField
          inputRef={dateInputRef}
          id="review-reminder-date"
          type="date"
          min={
            allowUnchangedPastRecurringStartDate
              ? originalReminder?.scheduledDate
              : todayLocalKey
          }
          leadingIcon="today"
          label={
            isRecurringRepeat ? t.addType.startDateLabel : t.addType.onceDateLabel
          }
          hint={
            isRecurringRepeat ? t.addType.startDateHint : t.addType.onceDateHint
          }
          value={dateValue}
          onChange={(e) => handleDateChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, dateValue: true }))}
          error={dateError}
          tabular
        />

        <FormField
          inputRef={timeInputRef}
          id="review-reminder-time"
          label={t.addReview.timeLabel}
          type="time"
          leadingIcon="schedule"
          value={time24}
          onChange={(e) => handleTimeChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, time24: true }))}
          error={timeError}
        />

        {/* Actions Footer */}
        <div className="flex flex-col sm:flex-row gap-sm sm:gap-md pt-md">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            leadingIcon="edit"
            onClick={handleEditDetails}
            className="w-full sm:w-auto sm:flex-1"
          >
            {t.addReview.editDetails}
          </Button>

          <Button
            ref={saveButtonRef}
            type="submit"
            variant="primary"
            size="lg"
            leadingIcon="check"
            className="w-full sm:w-auto sm:flex-1"
          >
            {t.addReview.confirmAndSave}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmScheduleEditOpen}
        variant="primary"
        icon="eventNote"
        confirmIcon="check"
        title={t.addReview.confirmEditDialogTitle}
        description={t.addReview.confirmEditDialogDesc}
        detailsSlot={
          editImpact ? (
            <ul className="flex flex-col gap-xs font-body text-body-sm text-on-surface [overflow-wrap:anywhere]">
              {editImpact.pendingCount > 0 ? (
                <li>{t.addReview.confirmEditPendingLine(editImpact.pendingCount)}</li>
              ) : null}
              {editImpact.snoozedOccurrences.map((occ) => (
                <li
                  key={occ.id}
                  className="text-on-warning-container font-medium"
                >
                  {t.addReview.confirmEditSnoozedLine(
                    formatDateKeyDisplay(occ.scheduledDate, language),
                    formatTime12Hour(occ.scheduledTime),
                    occ.snoozedUntil
                      ? formatTime12Hour(occ.snoozedUntil)
                      : formatTime12Hour(occ.scheduledTime),
                  )}
                </li>
              ))}
              <li>
                {t.addReview.confirmEditHistoryPreservedLine(
                  editImpact.preservedHistoryCount,
                )}
              </li>
              {editImpact.isPaused ? (
                <li>{t.addReview.confirmEditPausedKeptLine}</li>
              ) : null}
            </ul>
          ) : undefined
        }
        confirmLabel={t.addReview.confirmEditApplyBtn}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmScheduleEditOpen(false)}
        onConfirm={handleConfirmScheduleEdit}
        returnFocusRef={saveButtonRef}
      />
    </AppLayout>
  );
}
