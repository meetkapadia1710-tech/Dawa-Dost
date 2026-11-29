import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import {
  HideDetailsControl,
  HideDetailsNotice,
} from '../components/HideDetailsControl';
import { Icon } from '../components/Icon';
import { StatusBadge } from '../components/StatusBadge';
import { VoiceResponsePanel } from '../components/VoiceResponsePanel';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { translateSourceLabel } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  getOccurrenceLifecycleStatus,
  resolveTargetOccurrence,
} from '../lib/occurrences';
import { formatRepeatScheduleLabel } from '../lib/repeat';
import { formatDateKeyDisplay, formatTime12Hour } from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { DraftReminder } from '../types/reminder';

interface ReminderDueLocationState {
  occurrenceId?: string;
  reminderId?: string;
  isDemoPreview?: boolean;
}

export function ReminderDuePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    state,
    currentNow,
    speechStatus,
    speakText,
    stopSpeaking,
    muteSpokenPrompts,
    unmuteSpokenPrompts,
    setDraftReminder,
  } = useAppState();
  const { t, language } = useTranslation();

  const navState = (location.state as ReminderDueLocationState | null) ?? null;
  const requestedOccurrenceId =
    searchParams.get('occurrenceId') ?? navState?.occurrenceId ?? null;
  const requestedReminderId =
    searchParams.get('id') ?? navState?.reminderId ?? null;

  const resolved = resolveTargetOccurrence(
    state.occurrences,
    state.reminders,
    {
      occurrenceId: requestedOccurrenceId,
      reminderId: requestedReminderId,
    },
  );

  const selectedReminder =
    resolved?.reminder ??
    (requestedReminderId
      ? state.reminders.find((item) => item.id === requestedReminderId)
      : undefined) ??
    state.reminders.find((item) => item.scheduleState !== 'paused') ??
    state.reminders[0] ??
    null;

  const targetOccurrence =
    resolved && resolved.reminder.id === selectedReminder?.id
      ? resolved.occurrence
      : null;

  if (!selectedReminder) {
    return (
      <AppLayout
        mode="flow"
        flowHeader={{
          closeTo: ROUTES.today,
          rightSlot: (
            <StatusBadge
              variant="demo"
              labelOverride={t.reminderDue.demoBadge}
              compact
            />
          ),
        }}
      >
        <EmptyState
          ariaLabel={t.reminderDue.emptyAria}
          icon="notificationsNone"
          headingLevel="h1"
          title={t.reminderDue.noRemindersHeading}
          description={t.reminderDue.noRemindersBody}
          className="my-auto"
          actions={
            <>
              <ButtonLink
                to={ROUTES.addMethod}
                state={{ freshAdd: true }}
                onClick={() => setDraftReminder(null)}
                variant="primary"
                size="lg"
                leadingIcon="mic"
                className="w-full sm:w-auto"
              >
                {t.common.addReminder}
              </ButtonLink>
              <ButtonLink
                to={ROUTES.today}
                variant="secondary"
                size="md"
                className="w-full sm:w-auto"
              >
                {t.reminderDue.backToTodayLabel}
              </ButtonLink>
            </>
          }
        />
      </AppLayout>
    );
  }

  const isDemoEntry =
    isDemoReminder(selectedReminder) || Boolean(navState?.isDemoPreview);
  const displayTime24 = targetOccurrence
    ? getOccurrenceEffectiveTime24(targetOccurrence)
    : selectedReminder.snoozedUntil ?? selectedReminder.scheduledTime;
  const displayTime12 = formatTime12Hour(displayTime24);
  const localizedSource = translateSourceLabel(t, selectedReminder.sourceLabel);
  const repeatSummary = formatRepeatScheduleLabel(selectedReminder.repeat, t);
  const effectiveScheduleDate =
    targetOccurrence
      ? getOccurrenceEffectiveDateKey(targetOccurrence)
      : selectedReminder.scheduledDate;
  const lifecycleStatus = targetOccurrence
    ? getOccurrenceLifecycleStatus(targetOccurrence, selectedReminder, currentNow)
    : undefined;
  const isDeferredOccurrence = Boolean(
    targetOccurrence?.responseStatus === 'snoozed' &&
      targetOccurrence.snoozedUntil,
  );
  const formattedScheduleDate = effectiveScheduleDate
    ? formatDateKeyDisplay(effectiveScheduleDate, language)
    : '';
  const hideDetails = state.preferences.hideDetails;
  const displayMedicineForScreen = hideDetails
    ? t.hideDetails.maskedMedicine
    : selectedReminder.medicineName;
  const promptSentence = hideDetails
    ? t.reminderDue.promptQuestionHidden
    : t.reminderDue.promptQuestion(selectedReminder.medicineName);
  const spokenPromptsEnabled = state.preferences.spokenPromptsEnabled;
  const isSpeakingNow = speechStatus === 'speaking';
  const hasSpeechProblem =
    speechStatus === 'unsupported' || speechStatus === 'error';

  const encodedId = encodeURIComponent(selectedReminder.id);
  const queryString = targetOccurrence
    ? `occurrenceId=${encodeURIComponent(targetOccurrence.id)}&id=${encodedId}`
    : `id=${encodedId}`;
  const actionLinkState = targetOccurrence
    ? { occurrenceId: targetOccurrence.id, reminderId: selectedReminder.id }
    : { reminderId: selectedReminder.id };

  const editDraft: DraftReminder = {
    editingReminderId: selectedReminder.id,
    medicineName: selectedReminder.medicineName,
    doseText: selectedReminder.doseText,
    scheduledDate: selectedReminder.scheduledDate,
    scheduledTimeText: selectedReminder.scheduledTime,
    scheduledTime24: selectedReminder.scheduledTime,
    repeat: selectedReminder.repeat,
    sourceMethod:
      selectedReminder.sourceLabel === 'Entered by voice' ? 'voice' : 'type',
  };

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        closeTo: ROUTES.today,
        rightSlot: (
          <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
            <Icon name="notificationsActive" className="w-4 h-4 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {isDemoEntry ? t.reminderDue.demoBadge : t.reminderDue.inAppBadge}
            </span>
          </span>
        ),
      }}
    >
      <div className="flex-1 flex flex-col justify-center gap-lg sm:gap-xl my-sm [@media(max-height:500px)]:gap-md">
        <div className="flex flex-wrap items-center justify-end gap-sm">
          <HideDetailsControl />
        </div>

        <HideDetailsNotice />

        {/* Focused Reminder Card */}
        <article
          aria-label={t.reminderDue.cardAria}
          className="w-full min-w-0 bg-surface-container-lowest border-2 border-primary/30 rounded-xl p-md sm:p-2xl flex flex-col gap-lg sm:gap-xl shadow-whisper text-center items-center"
        >
          <span className="inline-flex items-center gap-xs max-w-full px-lg py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-md tabular-nums">
            <Icon name="schedule" className="w-4 h-4 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {isDemoEntry
                ? t.reminderDue.sampleTimeBadge(displayTime12)
                : displayTime12}
            </span>
          </span>

          <div className="w-full min-w-0 flex flex-col gap-sm">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface [overflow-wrap:anywhere]">
              {promptSentence}
            </h1>
            <p className="font-body text-body-sm text-outline [overflow-wrap:anywhere]">
              {t.reminderDue.sourceSubline(localizedSource)}
            </p>
            <div className="flex flex-wrap justify-center gap-xs min-w-0">
              {lifecycleStatus ? (
                <StatusBadge variant={lifecycleStatus} compact />
              ) : null}
              {formattedScheduleDate ? (
                <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant">
                  <Icon name="today" className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {selectedReminder.repeat.type === 'once' || targetOccurrence
                      ? t.reminderCard.onceDateLabel(formattedScheduleDate)
                      : t.reminderCard.startDateLabel(formattedScheduleDate)}
                  </span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant">
                <Icon name="repeat" className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{repeatSummary}</span>
              </span>
            </div>
            {isDeferredOccurrence && targetOccurrence ? (
              <p className="font-body text-body-sm text-on-warning-container [overflow-wrap:anywhere]">
                {t.reminderCard.deferredOriginal(
                  targetOccurrence.snoozedDate &&
                    targetOccurrence.snoozedDate !== targetOccurrence.scheduledDate
                    ? `${formatDateKeyDisplay(targetOccurrence.snoozedDate, language)}, ${formatTime12Hour(targetOccurrence.snoozedUntil!)}`
                    : formatTime12Hour(targetOccurrence.snoozedUntil!),
                  targetOccurrence.snoozedDate &&
                    targetOccurrence.snoozedDate !== targetOccurrence.scheduledDate
                    ? `${formatDateKeyDisplay(targetOccurrence.scheduledDate, language)}, ${formatTime12Hour(targetOccurrence.scheduledTime)}`
                    : formatTime12Hour(targetOccurrence.scheduledTime),
                )}
              </p>
            ) : null}
          </div>

          {/* User-entered Dose Box */}
          <div className="w-full min-w-0 bg-surface-container-low border border-outline-variant rounded-lg p-lg flex flex-col gap-xs">
            <span className="font-mono text-label-sm text-on-surface-variant">
              {isDemoEntry
                ? t.reminderDue.sampleDoseHeading
                : t.reminderDue.enteredDoseHeading}
            </span>
            <span className="font-title text-title-lg text-on-surface [overflow-wrap:anywhere]">
              {hideDetails ? t.hideDetails.maskedDose : selectedReminder.doseText}
            </span>
          </div>

          {/* Explicit Spoken Audio Controls (no auto-play on page load, Stop & Mute controls) */}
          <div className="w-full bg-surface-container-low/70 border border-outline-variant rounded-lg p-md flex flex-col items-center gap-sm">
            <div className="flex flex-wrap items-center justify-center gap-sm">
              {spokenPromptsEnabled ? (
                <>
                  {isSpeakingNow ? (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="inline-flex items-center gap-xs min-h-[44px] px-lg py-xs rounded-md bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                    >
                      <Icon name="close" className="w-4 h-4" />
                      <span>{t.reminderDue.stopAudioBtn}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => speakText(promptSentence)}
                      className="inline-flex items-center gap-xs min-h-[44px] px-lg py-xs rounded-md bg-surface-container-lowest border border-primary/30 text-primary font-label text-label-md hover:bg-primary-container/30 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                    >
                      <Icon name="volumeUp" className="w-4 h-4" />
                      <span>{t.reminderDue.hearPromptBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={muteSpokenPrompts}
                    className="inline-flex items-center gap-xs min-h-[44px] px-md py-xs rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface-variant font-label text-label-md hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <span>{t.reminderDue.muteBtn}</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {t.reminderDue.mutedNotice}
                  </span>
                  <button
                    type="button"
                    onClick={unmuteSpokenPrompts}
                    className="inline-flex items-center gap-xs min-h-[44px] px-md py-xs rounded-md bg-surface-container-lowest border border-outline-variant text-primary font-label text-label-sm hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <Icon name="volumeUp" className="w-4 h-4" />
                    <span>{t.reminderDue.unmuteBtn}</span>
                  </button>
                </>
              )}
            </div>

            {isSpeakingNow ? (
              <p
                role="status"
                className="font-label text-label-sm text-secondary"
              >
                {t.reminderDue.speakingNowLabel}
              </p>
            ) : hasSpeechProblem ? (
              <p
                role="status"
                className="font-body text-body-sm text-on-surface-variant"
              >
                {t.reminderDue.speechUnavailableNotice}
              </p>
            ) : spokenPromptsEnabled ? (
              <p className="font-body text-body-sm text-outline">
                {hideDetails
                  ? t.hideDetails.audioHiddenNote
                  : t.reminderDue.audioClarification}
              </p>
            ) : null}
          </div>

          {/* Explicit Tap-to-Speak Response Controls ("Taken" / "Remind me later") */}
          <VoiceResponsePanel
            reminderId={targetOccurrence?.id ?? selectedReminder.id}
            medicineName={displayMedicineForScreen}
            onConfirmTaken={() =>
              navigate(`${ROUTES.taken}?${queryString}`, {
                state: actionLinkState,
              })
            }
            onConfirmRemindLater={() =>
              navigate(`${ROUTES.remindLater}?${queryString}`, {
                state: actionLinkState,
              })
            }
          />

          {/* Two Large Actions: vertical stack on portrait phones, side-by-side on landscape & wider viewports */}
          <div className="grid grid-cols-1 sm:grid-cols-2 [@media(orientation:landscape)_and_(min-width:480px)]:grid-cols-2 gap-sm sm:gap-md w-full pt-xs">
            <ButtonLink
              to={`${ROUTES.taken}?${queryString}`}
              state={actionLinkState}
              variant="primary"
              size="xl"
              fullWidth
              leadingIcon="checkCircle"
            >
              {t.reminderDue.takenBtn}
            </ButtonLink>

            <ButtonLink
              to={`${ROUTES.remindLater}?${queryString}`}
              state={actionLinkState}
              variant="secondary"
              size="xl"
              fullWidth
              leadingIcon="snooze"
            >
              {t.reminderDue.remindLaterBtn}
            </ButtonLink>
          </div>
        </article>

        {/* Smaller Edit Option */}
        <div className="flex justify-center">
          <Link
            to={`${ROUTES.addReview}?mode=edit`}
            state={{
              draftReminder: editDraft,
              inputMethod: editDraft.sourceMethod,
              returnTo: `${ROUTES.reminderDue}?${queryString}`,
            }}
            onClick={() => setDraftReminder(editDraft)}
            className="inline-flex items-center gap-xs min-h-[44px] px-lg py-sm rounded-md text-on-surface-variant hover:text-primary hover:bg-surface-container-low font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Icon name="edit" className="w-[18px] h-[18px]" />
            <span>{t.reminderDue.editReminderLink}</span>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
