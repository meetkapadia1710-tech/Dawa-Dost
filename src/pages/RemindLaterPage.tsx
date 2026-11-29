import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '../components/Button';
import { FormField } from '../components/FormField';
import { Icon } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  resolveTargetOccurrence,
} from '../lib/occurrences';
import { isReminderScheduledForDate } from '../lib/repeat';
import {
  formatCurrentTime12Hour,
  formatDateKeyDisplay,
  formatTime12Hour,
  getLocalTodayDateKey,
  isDateTimeInPast,
  isTimeInFutureToday,
  isValidDateKey,
  maxDateKey,
  parseDateKeyToLocalDate,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { StorageFailureReason } from '../lib/storage';

interface RemindLaterNavigationState {
  occurrenceId?: string;
  reminderId?: string;
}

interface ConfirmedDeferralState {
  occurrenceId: string;
  reminderId: string;
  medicineName: string;
  doseText: string;
  occurrenceDate: string;
  deferredDate: string;
  isRepeating: boolean;
  originalTime24: string;
  deferredTime24: string;
  recordedAt: string;
  isDemo: boolean;
  persisted: boolean;
  storageIssue: StorageFailureReason | null;
}

export function RemindLaterPage() {
  const { state, storageHealth, deferOccurrence } = useAppState();
  const { t, language } = useTranslation();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navState =
    (location.state as RemindLaterNavigationState | null) ?? null;

  const requestedOccurrenceId =
    searchParams.get('occurrenceId')?.trim() ||
    navState?.occurrenceId?.trim() ||
    '';
  const requestedReminderId =
    searchParams.get('id')?.trim() || navState?.reminderId?.trim() || '';

  const resolved =
    requestedOccurrenceId || requestedReminderId
      ? resolveTargetOccurrence(state.occurrences, state.reminders, {
          occurrenceId: requestedOccurrenceId || null,
          reminderId: requestedReminderId || null,
        })
      : null;

  const targetOccurrence = resolved?.occurrence ?? null;
  const targetReminder = resolved?.reminder ?? null;

  const [now, setNow] = useState(() => new Date());
  const todayKeyInit = getLocalTodayDateKey(now);
  const [selectedDate, setSelectedDate] = useState(() =>
    targetOccurrence
      ? maxDateKey(
          targetOccurrence.snoozedDate ?? targetOccurrence.scheduledDate,
          todayKeyInit,
        )
      : todayKeyInit,
  );
  const [selectedTime24, setSelectedTime24] = useState('');
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [confirmedState, setConfirmedState] =
    useState<ConfirmedDeferralState | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);
  const confirmedHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (confirmedState) {
      window.requestAnimationFrame(() => {
        confirmedHeadingRef.current?.focus();
      });
    }
  }, [confirmedState]);

  useEffect(() => {
    const freshToday = getLocalTodayDateKey();
    setSelectedDate(
      targetOccurrence
        ? maxDateKey(
            targetOccurrence.snoozedDate ?? targetOccurrence.scheduledDate,
            freshToday,
          )
        : freshToday,
    );
    setSelectedTime24('');
    setHasAttemptedSubmit(false);
    setConfirmedState(null);
  }, [requestedOccurrenceId, requestedReminderId]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(intervalId);
  }, []);

  if ((!targetReminder || !targetOccurrence) && !confirmedState) {
    return (
      <AppLayout mode="flow" flowHeader={{}}>
        <div className="flex-1 flex flex-col justify-between gap-2xl my-md">
          <section
            aria-labelledby="remind-later-missing-heading"
            className="flex flex-col items-center text-center gap-lg sm:gap-xl my-auto bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-2xl shadow-whisper min-w-0"
          >
            <div className="w-16 h-16 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <Icon name="schedule" className="w-8 h-8" />
            </div>

            <div className="flex flex-col gap-sm max-w-sm min-w-0">
              <h1
                id="remind-later-missing-heading"
                className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]"
              >
                {t.remindLater.notFoundHeading}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
                {t.remindLater.notFoundBody}
              </p>
            </div>
          </section>

          <div className="flex flex-col gap-md">
            <ButtonLink
              to={ROUTES.today}
              variant="primary"
              size="lg"
              fullWidth
              leadingIcon="today"
            >
              {t.common.backToToday}
            </ButtonLink>

            <ButtonLink
              to={ROUTES.history}
              variant="secondary"
              size="md"
              fullWidth
              leadingIcon="history"
            >
              {t.remindersList.viewHistoryBtn}
            </ButtonLink>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (confirmedState) {
    const persisted =
      storageHealth.mode === 'ok' &&
      !storageHealth.hasSessionOnlyChanges &&
      confirmedState.persisted;
    const deferredTimePlain = formatTime12Hour(confirmedState.deferredTime24);
    const originalTimePlain = formatTime12Hour(confirmedState.originalTime24);
    const deferredTimeFormatted = confirmedState.isDemo
      ? t.reminderCard.sampleTimeLabel(deferredTimePlain)
      : deferredTimePlain;
    const originalTimeFormatted = confirmedState.isDemo
      ? t.reminderCard.sampleTimeLabel(originalTimePlain)
      : originalTimePlain;

    return (
      <AppLayout mode="flow" flowHeader={{}}>
        <div className="flex-1 flex flex-col justify-between gap-2xl my-md">
          <section
            aria-labelledby="remind-later-confirmed-heading"
            className="flex flex-col items-center text-center gap-xl my-auto py-md"
          >
            <div className="w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-whisper">
              <Icon name="snooze" className="w-10 h-10" />
            </div>

            <div className="flex flex-col items-center gap-sm">
              <div className="flex flex-wrap items-center justify-center gap-xs">
                <StatusBadge variant="snoozed" />
                {confirmedState.isDemo ? <StatusBadge variant="demo" /> : null}
              </div>
              <h1
                ref={confirmedHeadingRef}
                tabIndex={-1}
                id="remind-later-confirmed-heading"
                className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface focus:outline-none"
              >
                {persisted
                  ? t.remindLater.confirmedHeading
                  : t.remindLater.confirmedSessionOnlyHeading}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-md">
                {t.remindLater.confirmedSubline(
                  confirmedState.medicineName,
                  deferredTimeFormatted,
                )}
              </p>
            </div>

            <div
              aria-label={t.remindLater.detailsAria}
              className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-xl flex flex-col gap-md shadow-whisper text-left"
            >
              <span className="font-label text-label-sm uppercase tracking-wider text-outline">
                {t.remindLater.detailsLabel}
              </span>
              <dl className="flex flex-col gap-sm font-body text-body-md min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.takenResponse.medicineField}
                  </dt>
                  <dd className="sm:text-right font-semibold text-on-surface min-w-0 [overflow-wrap:anywhere]">
                    {confirmedState.medicineName}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.remindLater.doseTextField}
                  </dt>
                  <dd className="sm:text-right text-on-surface min-w-0 [overflow-wrap:anywhere]">
                    {confirmedState.doseText}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.remindLater.occurrenceDateField}
                  </dt>
                  <dd className="sm:text-right text-on-surface min-w-0 [overflow-wrap:anywhere]">
                    {formatDateKeyDisplay(confirmedState.occurrenceDate, language)}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.remindLater.newTimeField}
                  </dt>
                  <dd className="sm:text-right font-semibold text-primary tabular-nums min-w-0 [overflow-wrap:anywhere]">
                    {confirmedState.deferredDate !== confirmedState.occurrenceDate
                      ? `${formatDateKeyDisplay(confirmedState.deferredDate, language)}, ${deferredTimeFormatted}`
                      : deferredTimeFormatted}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.remindLater.originalTimeField}
                  </dt>
                  <dd className="sm:text-right text-on-surface tabular-nums min-w-0 [overflow-wrap:anywhere]">
                    {originalTimeFormatted}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-xs sm:gap-md min-w-0">
                  <dt className="text-on-surface-variant shrink-0">
                    {t.remindLater.responseRecordedField}
                  </dt>
                  <dd className="sm:text-right font-semibold text-on-warning-container min-w-0 [overflow-wrap:anywhere]">
                    {t.remindLater.responseRecordedVal(confirmedState.recordedAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <InfoAlert
              tone={persisted ? 'neutral' : 'warning'}
              icon="info"
              className="w-full text-left"
            >
              <div className="flex flex-col gap-xs">
                <p>
                  {persisted
                    ? t.remindLater.savedNote(deferredTimeFormatted)
                    : t.remindLater.sessionOnlyNote(deferredTimeFormatted)}
                </p>
                {confirmedState.isRepeating ? (
                  <p>
                    {t.remindLater.scheduleUnchangedNote(originalTimeFormatted)}
                  </p>
                ) : null}
              </div>
            </InfoAlert>
          </section>

          <div className="flex flex-col gap-md">
            <ButtonLink
              to={ROUTES.today}
              variant="primary"
              size="lg"
              fullWidth
              leadingIcon="today"
            >
              {t.common.backToToday}
            </ButtonLink>

            <ButtonLink
              to={ROUTES.history}
              variant="secondary"
              size="md"
              fullWidth
              leadingIcon="history"
            >
              {t.remindersList.viewHistoryBtn}
            </ButtonLink>
          </div>
        </div>
      </AppLayout>
    );
  }

  const reminder = targetReminder!;
  const occurrence = targetOccurrence!;
  const isDemo = isDemoReminder(reminder);
  const encodedId = encodeURIComponent(reminder.id);
  const backQuery = `occurrenceId=${encodeURIComponent(occurrence.id)}&id=${encodedId}`;
  const backState = { occurrenceId: occurrence.id, reminderId: reminder.id };
  const originalScheduledFormatted = formatTime12Hour(occurrence.scheduledTime);
  const originalScheduledDisplay = isDemo
    ? t.reminderCard.sampleTimeLabel(originalScheduledFormatted)
    : originalScheduledFormatted;
  const trimmedDate = selectedDate.trim();
  const trimmedTime = selectedTime24.trim();
  const todayKey = getLocalTodayDateKey(now);
  const isSelectedDateValid =
    isValidDateKey(trimmedDate) && trimmedDate >= todayKey;
  const isSelectedTimeValidFuture =
    isSelectedDateValid &&
    trimmedTime !== '' &&
    (trimmedDate === todayKey
      ? isTimeInFutureToday(trimmedTime, now)
      : !isDateTimeInPast(trimmedDate, trimmedTime, now));

  const inlineDateError =
    trimmedDate !== '' && !isSelectedDateValid
      ? t.remindLater.datePastError
      : hasAttemptedSubmit && trimmedDate === ''
        ? t.remindLater.datePastError
        : undefined;

  let inlineTimeError: string | undefined;
  if (isSelectedDateValid && trimmedTime !== '' && !isSelectedTimeValidFuture) {
    inlineTimeError = t.remindLater.timePastError(formatCurrentTime12Hour(now));
  } else if (hasAttemptedSubmit && trimmedTime === '') {
    inlineTimeError = t.remindLater.timeEmptyError;
  }

  const reminderById = new Map(state.reminders.map((item) => [item.id, item]));
  const parsedTargetDate = isSelectedDateValid
    ? parseDateKeyToLocalDate(trimmedDate)
    : null;
  const hasOverlappingSchedule =
    isSelectedTimeValidFuture &&
    (state.occurrences.some((other) => {
      if (other.id === occurrence.id) return false;
      const parent = reminderById.get(other.reminderId);
      if (!parent || parent.scheduleState !== 'active') return false;
      if (
        other.responseStatus !== 'upcoming' &&
        other.responseStatus !== 'due' &&
        other.responseStatus !== 'snoozed'
      ) {
        return false;
      }
      return (
        getOccurrenceEffectiveDateKey(other) === trimmedDate &&
        getOccurrenceEffectiveTime24(other) === trimmedTime
      );
    }) ||
      (parsedTargetDate !== null &&
        state.reminders.some((otherRem) => {
          if (otherRem.scheduleState !== 'active') return false;
          if (otherRem.id === reminder.id && trimmedDate === occurrence.scheduledDate) {
            return false;
          }
          return (
            otherRem.scheduledTime === trimmedTime &&
            isReminderScheduledForDate(otherRem, parsedTargetDate)
          );
        })));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSubmit(true);

    const freshNow = new Date();
    setNow(freshNow);

    const freshTodayKey = getLocalTodayDateKey(freshNow);
    const dateValid = isValidDateKey(trimmedDate) && trimmedDate >= freshTodayKey;
    if (!dateValid) {
      dateInputRef.current?.focus();
      return;
    }

    const validTime =
      trimmedTime !== '' &&
      (trimmedDate === freshTodayKey
        ? isTimeInFutureToday(trimmedTime, freshNow)
        : !isDateTimeInPast(trimmedDate, trimmedTime, freshNow));

    if (!validTime) {
      timeInputRef.current?.focus();
      return;
    }

    const recordedAt = formatCurrentTime12Hour(freshNow);
    const persistResult = deferOccurrence(occurrence.id, trimmedTime, trimmedDate);
    setConfirmedState({
      occurrenceId: occurrence.id,
      reminderId: reminder.id,
      medicineName: reminder.medicineName,
      doseText: reminder.doseText,
      occurrenceDate: occurrence.scheduledDate,
      deferredDate: trimmedDate,
      isRepeating: reminder.repeat.type !== 'once',
      originalTime24: occurrence.scheduledTime,
      deferredTime24: trimmedTime,
      recordedAt,
      isDemo,
      persisted: persistResult.persisted,
      storageIssue: persistResult.issue,
    });
  }

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: `${ROUTES.reminderDue}?${backQuery}`,
        backLabel: t.common.back,
        backAriaLabel: t.remindLater.backToReminderAria,
        backState,
      }}
    >
      <section
        aria-labelledby="remind-later-heading"
        className="flex-1 flex flex-col gap-xl my-auto py-sm"
      >
        <header className="flex flex-col gap-sm min-w-0">
          <div className="inline-flex items-center gap-sm self-start max-w-full px-md py-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
            <Icon name="snooze" className="w-4 h-4 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.remindLater.badgeLabel}</span>
          </div>
          <h1
            id="remind-later-heading"
            className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface [overflow-wrap:anywhere]"
          >
            {t.remindLater.chooserHeading}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
            {t.remindLater.chooserSubtitle}
          </p>
        </header>

        <div
          aria-label={t.remindLater.selectedReminderAria}
          className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl shadow-whisper flex flex-col gap-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-xs min-w-0">
            <span className="font-label text-label-sm uppercase tracking-wider text-outline [overflow-wrap:anywhere]">
              {t.remindLater.scheduledSectionLabel}
            </span>
            {isDemo ? (
              <StatusBadge
                variant="demo"
                labelOverride={t.common.demoExample}
                compact
              />
            ) : null}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-sm min-w-0">
            <p className="font-title text-title-lg text-on-surface min-w-0 flex-1 [overflow-wrap:anywhere]">
              {reminder.medicineName}
            </p>
            <p className="font-label text-label-lg text-primary tabular-nums max-w-full [overflow-wrap:anywhere]">
              {originalScheduledDisplay}
            </p>
          </div>
          <p className="font-body text-body-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
            {reminder.doseText}
          </p>
          <p className="font-label text-label-sm text-outline min-w-0 [overflow-wrap:anywhere]">
            {t.reminderCard.occurrenceDateLabel(
              formatDateKeyDisplay(occurrence.scheduledDate, language),
            )}
          </p>
          {occurrence.responseStatus === 'snoozed' && occurrence.snoozedUntil ? (
            <p className="font-body text-body-sm text-on-warning-container tabular-nums pt-xs min-w-0 [overflow-wrap:anywhere]">
              {t.remindLater.currentlyDeferred(
                formatTime12Hour(occurrence.snoozedUntil),
              )}
            </p>
          ) : null}
        </div>

        <InfoAlert tone="safety" icon="info">
          {t.remindLater.healthcareInstructionNote}
        </InfoAlert>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl shadow-whisper flex flex-col gap-lg sm:gap-xl"
        >
          <FormField
            inputRef={dateInputRef}
            id="remind-later-date"
            name="remindLaterDate"
            type="date"
            min={todayKey}
            label={t.remindLater.newDateLabel}
            leadingIcon="today"
            tabular
            required
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setNow(new Date());
            }}
            hint={t.remindLater.newDateHint}
            error={inlineDateError}
          />

          <FormField
            inputRef={timeInputRef}
            id="remind-later-time"
            name="remindLaterTime"
            type="time"
            label={t.remindLater.newTimeLabel}
            leadingIcon="schedule"
            tabular
            required
            value={selectedTime24}
            onChange={(event) => {
              setSelectedTime24(event.target.value);
              setNow(new Date());
            }}
            hint={t.remindLater.newTimeHint}
            error={inlineTimeError}
          />

          {hasOverlappingSchedule ? (
            <InfoAlert tone="info" icon="schedule">
              {t.remindLater.overlapWarning(
                formatDateKeyDisplay(trimmedDate, language),
                formatTime12Hour(trimmedTime),
              )}
            </InfoAlert>
          ) : null}

          {isSelectedTimeValidFuture ? (
            <p className="rounded-md bg-surface-container-low border border-outline-variant/60 px-lg py-md font-body text-body-sm text-on-surface min-w-0 [overflow-wrap:anywhere]">
              {t.remindLater.readyPreview(
                reminder.medicineName,
                trimmedDate !== todayKey
                  ? `${formatDateKeyDisplay(trimmedDate, language)}, ${formatTime12Hour(trimmedTime)}`
                  : formatTime12Hour(trimmedTime),
              )}
            </p>
          ) : null}

          <div className="flex flex-col gap-md">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              leadingIcon="snooze"
            >
              {t.remindLater.confirmNewTime}
            </Button>

            <ButtonLink
              to={`${ROUTES.reminderDue}?${backQuery}`}
              state={backState}
              variant="secondary"
              size="md"
              fullWidth
            >
              {t.remindLater.cancelAndGoBack}
            </ButtonLink>
          </div>
        </form>
      </section>
    </AppLayout>
  );
}
