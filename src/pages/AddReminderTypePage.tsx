import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ActionFeedbackBanner } from '../components/ActionFeedbackBanner';
import { Button, ButtonLink } from '../components/Button';
import { FormField } from '../components/FormField';
import { InfoAlert } from '../components/InfoAlert';
import { RepeatScheduleField } from '../components/RepeatScheduleField';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { validateRepeatSelection } from '../lib/repeat';
import {
  formatCurrentTime12Hour,
  formatDateKeyDisplay,
  getLocalTodayDateKey,
  isDateInPast,
  isDateTimeInPast,
  isValidDateKey,
  parseExplicitTimeTo24Hour,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { DraftReminder, DraftReminderRepeat } from '../types/reminder';

type FocusFieldKey =
  | 'medicineName'
  | 'doseText'
  | 'scheduledTimeText'
  | 'scheduledDate'
  | 'repeat';

interface TypeDetailsLocationState {
  draftReminder?: DraftReminder;
  inputMethod?: 'voice' | 'type';
  fromVoice?: boolean;
  fromReview?: boolean;
  focusField?: FocusFieldKey;
}

/**
 * Validates that a time string is a usable 24-hour "HH:MM" value (00:00–23:59).
 */
function isUsableTime24(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value.trim());
}

/**
 * Typed-details entry screen (Step 2 of 3 when typing or switching from voice).
 * Lets the user enter or edit medicine name, exact dose text, and reminder time
 * without autocorrect, medical suggestions, or premature saving, then passes the
 * validated exact values forward to the Review & edit screen.
 */
export function AddReminderTypePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { state, setSelectedInputMethod, setDraftReminder } = useAppState();
  const { t, language } = useTranslation();

  const navState = (location.state as TypeDetailsLocationState | null) ?? null;
  const queryMode = searchParams.get('mode');
  const cameFromVoice =
    Boolean(navState?.fromVoice) || queryMode === 'voice-fallback';

  const initialDraft = navState?.draftReminder ?? state.draftReminder;

  const parsedInitialDate =
    initialDraft?.scheduledDate && isValidDateKey(initialDraft.scheduledDate)
      ? initialDraft.scheduledDate.trim()
      : '';

  const parsedInitialTime24 = initialDraft?.scheduledTime24
    ? isUsableTime24(initialDraft.scheduledTime24)
      ? initialDraft.scheduledTime24.trim()
      : ''
    : parseExplicitTimeTo24Hour(initialDraft?.scheduledTimeText ?? '');

  const initialUnclearTimeNote =
    initialDraft?.scheduledTimeText &&
    initialDraft.scheduledTimeText.trim().length > 0 &&
    !parsedInitialTime24
      ? initialDraft.scheduledTimeText.trim()
      : '';

  const [medicineName, setMedicineName] = useState(
    () => initialDraft?.medicineName ?? '',
  );
  const [doseText, setDoseText] = useState(
    () => initialDraft?.doseText ?? '',
  );
  const [dateValue, setDateValue] = useState(() => parsedInitialDate);
  const [timeValue, setTimeValue] = useState(() => parsedInitialTime24);
  const [repeatDraft, setRepeatDraft] = useState<DraftReminderRepeat | undefined>(
    () => initialDraft?.repeat,
  );
  const [unclearVoiceTimeNote] = useState(() => initialUnclearTimeNote);
  const [touched, setTouched] = useState({
    medicineName: false,
    doseText: false,
    dateValue: Boolean(initialDraft?.scheduledDateText && !parsedInitialDate),
    timeValue: Boolean(initialUnclearTimeNote),
    repeat: false,
  });

  const [hasSubmittedInvalid, setHasSubmittedInvalid] = useState(false);
  const medicineInputRef = useRef<HTMLInputElement | null>(null);
  const doseInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatRadioRef = useRef<HTMLInputElement | null>(null);
  const firstRepeatDayRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedInputMethod('type');
  }, [setSelectedInputMethod]);

  useEffect(() => {
    const target = navState?.focusField;
    if (target === 'doseText') {
      doseInputRef.current?.focus();
    } else if (target === 'scheduledDate') {
      dateInputRef.current?.focus();
    } else if (target === 'scheduledTimeText' || initialUnclearTimeNote) {
      timeInputRef.current?.focus();
    } else if (target === 'repeat') {
      firstRepeatRadioRef.current?.focus();
    } else if (target === 'medicineName') {
      medicineInputRef.current?.focus();
    }
  }, [initialUnclearTimeNote, navState?.focusField]);

  const buildCurrentDraft = (
    nextMedicine: string,
    nextDose: string,
    nextDate: string,
    nextTime: string,
    nextRepeat: DraftReminderRepeat | undefined,
  ): DraftReminder => {
    const normalizedTime = nextTime.trim();
    const normalizedDate = nextDate.trim();
    const usable = isUsableTime24(normalizedTime);
    const usableDate = isValidDateKey(normalizedDate);
    return {
      editingReminderId: initialDraft?.editingReminderId,
      medicineName: nextMedicine,
      doseText: nextDose,
      scheduledDate: usableDate ? normalizedDate : undefined,
      scheduledDateText: normalizedDate || initialDraft?.scheduledDateText,
      scheduledTimeText:
        normalizedTime || initialDraft?.scheduledTimeText || '',
      scheduledTime24: usable ? normalizedTime : undefined,
      repeat: nextRepeat,
      sourceMethod: 'type',
    };
  };

  const syncDraft = (
    nextMedicine: string,
    nextDose: string,
    nextDate: string,
    nextTime: string,
    nextRepeat: DraftReminderRepeat | undefined,
  ) => {
    setDraftReminder(
      buildCurrentDraft(nextMedicine, nextDose, nextDate, nextTime, nextRepeat),
    );
  };

  const now = new Date();
  const todayLocalKey = getLocalTodayDateKey(now);
  const trimmedMedicine = medicineName.trim();
  const trimmedDose = doseText.trim();
  const trimmedDate = dateValue.trim();
  const trimmedTime = timeValue.trim();
  const isDateUsable = isValidDateKey(trimmedDate);
  const isDatePast = isDateUsable && isDateInPast(trimmedDate, now);
  const isTimeUsable = isUsableTime24(trimmedTime);
  const isTimePastForDate =
    isDateUsable &&
    !isDatePast &&
    isTimeUsable &&
    isDateTimeInPast(trimmedDate, trimmedTime, now);
  const validRepeat = validateRepeatSelection(repeatDraft);

  const isRecurringRepeat =
    repeatDraft?.type === 'daily' || repeatDraft?.type === 'weekly';

  const medicineError =
    touched.medicineName && !trimmedMedicine
      ? t.addType.medicineMissingError
      : undefined;

  const doseError =
    touched.doseText && !trimmedDose ? t.addType.doseMissingError : undefined;

  let dateError: string | undefined;
  if (touched.dateValue) {
    if (!trimmedDate) {
      dateError = t.addType.dateMissingError;
    } else if (!isDateUsable) {
      dateError = t.addType.dateInvalidError;
    } else if (isDatePast) {
      dateError = t.addType.datePastError(
        formatDateKeyDisplay(todayLocalKey, language),
      );
    }
  }

  let timeError: string | undefined;
  if (touched.timeValue || Boolean(unclearVoiceTimeNote)) {
    if (!trimmedTime) {
      timeError = unclearVoiceTimeNote
        ? t.addType.timeUnclearError(unclearVoiceTimeNote)
        : t.addType.timeMissingError;
    } else if (!isTimeUsable) {
      timeError = t.addType.timeInvalidError;
    } else if (isTimePastForDate) {
      timeError = t.addType.timePastForDateError(formatCurrentTime12Hour(now));
    }
  }

  let repeatError: string | undefined;
  if (touched.repeat && !validRepeat) {
    repeatError =
      repeatDraft?.type === 'weekly'
        ? t.repeat.missingDaysError
        : t.repeat.missingRepeatError;
  }

  const handleMedicineChange = (value: string) => {
    setMedicineName(value);
    setTouched((prev) => ({ ...prev, medicineName: true }));
    syncDraft(value, doseText, dateValue, timeValue, repeatDraft);
  };

  const handleDoseChange = (value: string) => {
    setDoseText(value);
    setTouched((prev) => ({ ...prev, doseText: true }));
    syncDraft(medicineName, value, dateValue, timeValue, repeatDraft);
  };

  const handleDateChange = (value: string) => {
    setDateValue(value);
    setTouched((prev) => ({ ...prev, dateValue: true }));
    syncDraft(medicineName, doseText, value, timeValue, repeatDraft);
  };

  const handleTimeChange = (value: string) => {
    setTimeValue(value);
    setTouched((prev) => ({ ...prev, timeValue: true }));
    syncDraft(medicineName, doseText, dateValue, value, repeatDraft);
  };

  const handleRepeatChange = (nextRepeat: DraftReminderRepeat) => {
    setRepeatDraft(nextRepeat);
    setTouched((prev) => ({ ...prev, repeat: true }));
    syncDraft(medicineName, doseText, dateValue, timeValue, nextRepeat);
  };

  const handleContinue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const freshNow = new Date();
    setTouched({
      medicineName: true,
      doseText: true,
      dateValue: true,
      timeValue: true,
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
    if (!trimmedDate || !isValidDateKey(trimmedDate) || isDateInPast(trimmedDate, freshNow)) {
      setHasSubmittedInvalid(true);
      dateInputRef.current?.focus();
      return;
    }
    if (
      !trimmedTime ||
      !isTimeUsable ||
      isDateTimeInPast(trimmedDate, trimmedTime, freshNow)
    ) {
      setHasSubmittedInvalid(true);
      timeInputRef.current?.focus();
      return;
    }

    setHasSubmittedInvalid(false);

    const nextDraft: DraftReminder = {
      editingReminderId: initialDraft?.editingReminderId,
      medicineName,
      doseText,
      scheduledDate: trimmedDate,
      scheduledDateText: trimmedDate,
      scheduledTimeText: trimmedTime,
      scheduledTime24: trimmedTime,
      repeat: validRepeat,
      sourceMethod: 'type',
    };

    setSelectedInputMethod('type');
    setDraftReminder(nextDraft);
    navigate(`${ROUTES.addReview}?mode=type`, {
      state: {
        draftReminder: nextDraft,
        inputMethod: 'type',
        fromTyped: true,
        fromVoiceFallback: cameFromVoice,
      },
    });
  };

  const currentDraft = buildCurrentDraft(
    medicineName,
    doseText,
    dateValue,
    timeValue,
    repeatDraft,
  );

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: cameFromVoice ? ROUTES.addVoice : ROUTES.addMethod,
        backLabel: t.common.back,
        backAriaLabel: cameFromVoice
          ? t.addType.backToVoiceAria
          : t.addType.backToMethodAria,
        backState: cameFromVoice
          ? { fromReview: true, fromTyped: true, draftReminder: currentDraft }
          : { fromTyped: true, draftReminder: currentDraft },
        onBackClick: () => setDraftReminder(currentDraft),
        stepCurrent: 2,
        stepTotal: 3,
      }}
    >
      <section className="flex flex-col gap-xs min-w-0">
        <h1 className="font-headline text-headline-lg text-on-surface [overflow-wrap:anywhere]">
          {t.addType.heading}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
          {t.addType.subtitle}
        </p>
      </section>

      {cameFromVoice ? (
        <InfoAlert tone="info" icon="keyboard">
          {t.addType.voiceFallbackNotice}
        </InfoAlert>
      ) : null}

      <form
        onSubmit={handleContinue}
        noValidate
        className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl shadow-whisper flex flex-col gap-lg"
      >
        <ActionFeedbackBanner
          variant="error"
          message={
            hasSubmittedInvalid &&
            (!trimmedMedicine ||
              !trimmedDose ||
              !validRepeat ||
              !isDateUsable ||
              isDatePast ||
              !trimmedTime ||
              !isTimeUsable ||
              isTimePastForDate)
              ? t.common.formErrorSummary
              : ''
          }
        />

        <FormField
          inputRef={medicineInputRef}
          id="typed-medicine-name"
          name="medicineName"
          label={t.addType.medicineLabel}
          placeholder={t.addType.medicinePlaceholder}
          value={medicineName}
          onChange={(e) => handleMedicineChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, medicineName: true }))}
          error={medicineError}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          required
        />

        <FormField
          inputRef={doseInputRef}
          id="typed-dose-text"
          name="doseText"
          label={t.addType.doseLabel}
          placeholder={t.addType.dosePlaceholder}
          hint={t.addType.doseHint}
          value={doseText}
          onChange={(e) => handleDoseChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, doseText: true }))}
          error={doseError}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          required
        />

        <RepeatScheduleField
          idPrefix="typed-repeat"
          value={repeatDraft}
          onChange={handleRepeatChange}
          onBlurField={() => setTouched((prev) => ({ ...prev, repeat: true }))}
          error={repeatError}
          firstRadioRef={firstRepeatRadioRef}
          firstDayRef={firstRepeatDayRef}
        />

        <FormField
          inputRef={dateInputRef}
          id="typed-reminder-date"
          name="scheduledDate"
          type="date"
          min={todayLocalKey}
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
          required
        />

        <FormField
          inputRef={timeInputRef}
          id="typed-reminder-time"
          name="scheduledTime"
          type="time"
          leadingIcon="schedule"
          label={t.addType.timeLabel}
          hint={t.addType.timeHint}
          value={timeValue}
          onChange={(e) => handleTimeChange(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, timeValue: true }))}
          error={timeError}
          tabular
          required
        />

        <div className="flex flex-col gap-sm pt-sm">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            trailingIcon="arrowForward"
          >
            {t.addType.continueToReview}
          </Button>

          <ButtonLink
            to={ROUTES.addVoice}
            state={{ fromReview: true, draftReminder: currentDraft }}
            onClick={() => setDraftReminder(currentDraft)}
            variant="secondary"
            size="md"
            fullWidth
            leadingIcon="mic"
          >
            {t.addType.switchToVoice}
          </ButtonLink>

          <ButtonLink
            to={ROUTES.today}
            onClick={() => setDraftReminder(null)}
            variant="tertiary"
            size="md"
            fullWidth
          >
            {t.common.cancel}
          </ButtonLink>
        </div>
      </form>
    </AppLayout>
  );
}
