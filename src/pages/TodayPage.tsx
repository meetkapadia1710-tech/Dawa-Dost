import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ActionFeedbackBanner } from '../components/ActionFeedbackBanner';
import { Button, ButtonLink } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import {
  HideDetailsControl,
  HideDetailsNotice,
} from '../components/HideDetailsControl';
import { Icon } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { ReminderCard } from '../components/ReminderCard';
import { AppLayout } from '../components/layout/AppLayout';
import { DemoDataLabel } from '../components/layout/DemoDataLabel';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { isDemoProfileName, isDemoReminder } from '../data/demoData';
import type { Messages } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  getOccurrenceLifecycleStatus,
} from '../lib/occurrences';
import { getLocalTodayDateKey, getTimeOfDayGroup, timeToMinutes } from '../lib/time';
import { ROUTES } from '../routes/screens';
import type {
  Reminder,
  ReminderOccurrence,
  ReminderResponseStatus,
  TimeOfDayGroup,
} from '../types/reminder';

interface TodayOccurrenceItem {
  occurrence: ReminderOccurrence;
  reminder: Reminder;
  lifecycleStatus: ReminderResponseStatus;
  hasSnoozeOverlap: boolean;
}

const GROUP_ORDER: readonly TimeOfDayGroup[] = ['morning', 'afternoon', 'evening'];

function getGreetingForCurrentHour(
  t: Messages,
  hour = new Date().getHours(),
): string {
  if (hour < 12) return t.greetings.morning;
  if (hour < 17) return t.greetings.afternoon;
  return t.greetings.evening;
}

function buildNeutralSummary(items: TodayOccurrenceItem[], t: Messages): string {
  if (items.length === 0) {
    return t.today.noActiveScheduled;
  }

  const total = items.length;
  const dueCount = items.filter((item) => item.lifecycleStatus === 'due').length;
  const takenCount = items.filter(
    (item) => item.lifecycleStatus === 'taken',
  ).length;
  const upcomingCount = items.filter(
    (item) => item.lifecycleStatus === 'upcoming',
  ).length;
  const deferredCount = items.filter(
    (item) => item.lifecycleStatus === 'snoozed',
  ).length;
  const noResponseCount = items.filter(
    (item) => item.lifecycleStatus === 'no_response',
  ).length;

  const parts = [
    t.today.summaryScheduled(total),
    ...(dueCount > 0 ? [t.today.summaryDue(dueCount)] : []),
    t.today.summaryTaken(takenCount),
  ];

  if (upcomingCount > 0) {
    parts.push(t.today.summaryUpcoming(upcomingCount));
  }
  if (deferredCount > 0) {
    parts.push(t.today.summaryDeferred(deferredCount));
  }
  if (noResponseCount > 0) {
    parts.push(t.today.summaryNoResponse(noResponseCount));
  }

  return parts.join(' • ');
}

export function TodayPage() {
  const {
    state,
    currentNow,
    loadDemoScenario,
    resetDemoScenario,
    setDraftReminder,
    speakText,
    stopSpeaking,
  } = useAppState();
  const { canInstall, promptInstall } = usePwa();
  const { t } = useTranslation();
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [demoFeedback, setDemoFeedback] = useState('');

  const todayKey = getLocalTodayDateKey(currentNow);

  const todayOccurrences = useMemo<TodayOccurrenceItem[]>(() => {
    if (previewEmpty) return [];
    const reminderById = new Map(state.reminders.map((r) => [r.id, r]));
    const rawItems: Array<{
      occurrence: ReminderOccurrence;
      reminder: Reminder;
      lifecycleStatus: ReminderResponseStatus;
      effectiveTime24: string;
    }> = [];

    for (const occ of state.occurrences) {
      const belongsToToday =
        getOccurrenceEffectiveDateKey(occ) === todayKey ||
        (occ.responseStatus === 'taken' && occ.snoozedDate === todayKey);
      if (!belongsToToday) continue;
      const reminder = reminderById.get(occ.reminderId);
      if (!reminder || !reminder.scheduledDate) continue;
      if (
        reminder.scheduleState === 'paused' &&
        occ.responseStatus !== 'taken'
      ) {
        continue;
      }
      const lifecycleStatus = getOccurrenceLifecycleStatus(
        occ,
        reminder,
        currentNow,
      );
      rawItems.push({
        occurrence: occ,
        reminder,
        lifecycleStatus,
        effectiveTime24: getOccurrenceEffectiveTime24(occ),
      });
    }

    const activeItemsByTime = new Map<string, typeof rawItems>();
    for (const entry of rawItems) {
      if (
        entry.lifecycleStatus === 'taken' ||
        entry.lifecycleStatus === 'no_response'
      ) {
        continue;
      }
      const bucket = activeItemsByTime.get(entry.effectiveTime24);
      if (bucket) {
        bucket.push(entry);
      } else {
        activeItemsByTime.set(entry.effectiveTime24, [entry]);
      }
    }

    return rawItems
      .map((entry) => {
        const bucket = activeItemsByTime.get(entry.effectiveTime24) ?? [];
        const hasSnoozeOverlap =
          bucket.length > 1 &&
          bucket.some((item) => item.occurrence.responseStatus === 'snoozed');
        return {
          occurrence: entry.occurrence,
          reminder: entry.reminder,
          lifecycleStatus: entry.lifecycleStatus,
          hasSnoozeOverlap,
        };
      })
      .sort((a, b) => {
        const diff =
          timeToMinutes(getOccurrenceEffectiveTime24(a.occurrence)) -
          timeToMinutes(getOccurrenceEffectiveTime24(b.occurrence));
        if (diff !== 0) return diff;
        const origDiff =
          timeToMinutes(a.occurrence.scheduledTime) -
          timeToMinutes(b.occurrence.scheduledTime);
        if (origDiff !== 0) return origDiff;
        return a.occurrence.id.localeCompare(b.occurrence.id);
      });
  }, [currentNow, previewEmpty, state.occurrences, state.reminders, todayKey]);

  const dueTodayItems = useMemo(
    () =>
      todayOccurrences.filter((item) => item.lifecycleStatus === 'due'),
    [todayOccurrences],
  );

  const groupedOccurrences = useMemo(() => {
    const groups: Record<TimeOfDayGroup, TodayOccurrenceItem[]> = {
      morning: [],
      afternoon: [],
      evening: [],
    };
    for (const item of todayOccurrences) {
      if (item.lifecycleStatus === 'due') continue;
      const group = getTimeOfDayGroup(
        getOccurrenceEffectiveTime24(item.occurrence),
      );
      groups[group].push(item);
    }
    return groups;
  }, [todayOccurrences]);

  const greeting = getGreetingForCurrentHour(t, currentNow.getHours());
  const summaryText = buildNeutralSummary(todayOccurrences, t);
  const unscheduledReminders = useMemo(
    () =>
      previewEmpty
        ? []
        : state.reminders.filter((reminder) => !reminder.scheduledDate),
    [previewEmpty, state.reminders],
  );
  const scheduledReminders = useMemo(
    () =>
      previewEmpty
        ? []
        : state.reminders.filter((reminder) => Boolean(reminder.scheduledDate)),
    [previewEmpty, state.reminders],
  );
  const hasPausedOnly =
    !previewEmpty &&
    todayOccurrences.length === 0 &&
    scheduledReminders.length > 0 &&
    scheduledReminders.every((item) => item.scheduleState === 'paused');
  const hasOtherDaysOnly =
    !previewEmpty &&
    todayOccurrences.length === 0 &&
    scheduledReminders.length > 0 &&
    !hasPausedOnly;
  const hasUnscheduledOnly =
    !previewEmpty &&
    todayOccurrences.length === 0 &&
    scheduledReminders.length === 0 &&
    unscheduledReminders.length > 0;
  const demoTargetItem =
    dueTodayItems[0] ??
    todayOccurrences.find(
      (item) =>
        item.reminder.scheduleState === 'active' &&
        item.lifecycleStatus !== 'taken',
    ) ??
    todayOccurrences.find((item) => item.reminder.scheduleState === 'active') ??
    todayOccurrences[0] ??
    null;

  const memberName = state.preferences.memberDisplayName.trim();
  const isDemoProfile = isDemoProfileName(memberName);
  const hasDemoContent = state.reminders.some(isDemoReminder) || isDemoProfile;
  const hasUserReminders = state.reminders.some((r) => !isDemoReminder(r));

  const handleLoadDemoScenario = () => {
    setPreviewEmpty(false);
    loadDemoScenario();
    setDemoFeedback(t.common.demoLoadedMessage);
  };

  const handleResetDemo = () => {
    resetDemoScenario();
    setDemoFeedback(
      hasUserReminders
        ? t.common.demoResetWithUserMessage
        : t.common.demoResetEmptyMessage,
    );
  };

  return (
    <AppLayout mode="app">
      {/* Greeting & Demo Profile Context */}
      <section className="flex flex-col gap-sm min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
            {greeting}
          </h1>
          <div className="flex flex-wrap items-center gap-xs max-w-full">
            {canInstall ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leadingIcon="download"
                onClick={() => void promptInstall()}
              >
                {t.pwa.installAppBtn}
              </Button>
            ) : null}
            <HideDetailsControl />
            <DemoDataLabel variant="badge" />
          </div>
        </div>
        <p className="font-body text-body-md text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
          {isDemoProfile
            ? t.today.demoProfileSubline(memberName)
            : memberName
              ? t.today.routineForMember(memberName)
              : t.today.routineWaitingSetup}
        </p>
      </section>

      <HideDetailsNotice />

      <ActionFeedbackBanner
        variant="success"
        message={demoFeedback}
        onDismiss={() => setDemoFeedback('')}
        dismissLabel={t.common.dismiss}
      />

      {unscheduledReminders.length > 0 ? (
        <InfoAlert
          tone="info"
          icon="today"
          title={t.today.unscheduledBannerTitle(unscheduledReminders.length)}
        >
          <div className="flex flex-col gap-sm">
            <p>{t.today.unscheduledBannerBody}</p>
            <div>
              <ButtonLink to={ROUTES.reminders} variant="secondary" size="sm">
                {t.today.reviewInRemindersBtn}
              </ButtonLink>
            </div>
          </div>
        </InfoAlert>
      ) : null}

      {/* Compact Routine Summary Card (when reminders exist) */}
      {state.reminders.length > 0 && !previewEmpty ? (
        <section
          aria-label={t.today.summaryAria}
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-lg flex flex-col md:flex-row md:items-center justify-between gap-md min-w-0 shadow-whisper"
        >
          <div className="flex items-start gap-sm sm:gap-md min-w-0 flex-1">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container shrink-0">
              <Icon name="eventNote" className="w-5 h-5" />
            </span>
            <div className="flex flex-col gap-xs min-w-0 flex-1">
              <h2 className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]">
                {t.today.summaryHeading}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                {summaryText}
              </p>
              <p className="font-body text-body-sm text-outline [overflow-wrap:anywhere]">
                {state.preferences.spokenPromptsEnabled
                  ? t.today.demoAudioNoteOn
                  : t.today.demoAudioNoteMuted}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-sm max-w-full md:shrink-0">
            {demoTargetItem ? (
              <ButtonLink
                to={`${ROUTES.reminderDue}?occurrenceId=${encodeURIComponent(demoTargetItem.occurrence.id)}&id=${encodeURIComponent(demoTargetItem.reminder.id)}`}
                state={{
                  occurrenceId: demoTargetItem.occurrence.id,
                  reminderId: demoTargetItem.reminder.id,
                  isDemoPreview: true,
                }}
                onClick={() => {
                  if (state.preferences.spokenPromptsEnabled) {
                    speakText(
                      state.preferences.hideDetails
                        ? t.reminderDue.promptQuestionHidden
                        : t.reminderDue.promptQuestion(
                            demoTargetItem.reminder.medicineName,
                          ),
                    );
                  }
                }}
                variant="accent"
                size="sm"
                leadingIcon="notificationsActive"
                className="w-full sm:w-auto min-h-[44px] px-lg"
              >
                {t.today.tryDemoCta}
              </ButtonLink>
            ) : null}

            {hasDemoContent ? (
              <Button
                type="button"
                variant="subtle"
                size="sm"
                leadingIcon="refresh"
                onClick={handleResetDemo}
                className="w-full sm:w-auto min-h-[44px] px-md"
              >
                {t.common.resetDemo}
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Prominent Primary Action: Add Reminder */}
      <section aria-label={t.today.addAria}>
        <ButtonLink
          to={ROUTES.addMethod}
          state={{ freshAdd: true }}
          onClick={() => setDraftReminder(null)}
          variant="primary"
          size="xl"
          fullWidth
          leadingIcon="mic"
        >
          {t.common.addReminder}
        </ButtonLink>
      </section>

      {/* Grouped Reminders or Empty State */}
      {todayOccurrences.length === 0 ? (
        <EmptyState
          ariaLabel={t.today.emptyAria}
          icon="notificationsNone"
          title={
            hasPausedOnly
              ? t.today.allPausedHeading
              : hasOtherDaysOnly
                ? t.today.otherDaysHeading
                : hasUnscheduledOnly
                  ? t.today.unscheduledBannerTitle(unscheduledReminders.length)
                  : t.today.emptyHeading
          }
          description={
            hasPausedOnly
              ? t.today.allPausedBody
              : hasOtherDaysOnly
                ? t.today.otherDaysBody
                : hasUnscheduledOnly
                  ? t.today.unscheduledBannerBody
                  : t.today.emptyBody
          }
          actions={
            <>
              <ButtonLink
                to={ROUTES.addMethod}
                state={{ freshAdd: true }}
                onClick={() => setDraftReminder(null)}
                variant="primary"
                size="md"
                leadingIcon="mic"
                className="w-full sm:w-auto"
              >
                {t.common.addReminder}
              </ButtonLink>

              {previewEmpty ? (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setPreviewEmpty(false)}
                  className="w-full sm:w-auto"
                >
                  {t.today.showDemoReminders}
                </Button>
              ) : hasPausedOnly || hasOtherDaysOnly || hasUnscheduledOnly ? (
                <ButtonLink
                  to={ROUTES.reminders}
                  variant="secondary"
                  size="md"
                  className="w-full sm:w-auto"
                >
                  {t.common.openReminders}
                </ButtonLink>
              ) : (
                <Button
                  variant="secondary"
                  size="md"
                  leadingIcon="science"
                  onClick={handleLoadDemoScenario}
                  className="w-full sm:w-auto"
                >
                  {t.common.loadDemoScenario}
                </Button>
              )}
            </>
          }
        />
      ) : (
        <div className="flex flex-col gap-xl">
          {dueTodayItems.length > 0 ? (
            <section
              aria-labelledby="due-today-heading"
              data-testid="today-due-section"
              className="flex flex-col gap-md rounded-xl border-2 border-primary/30 bg-primary-container/25 p-md sm:p-lg"
            >
              <div className="flex flex-col gap-xs">
                <div className="flex items-center gap-xs">
                  <Icon
                    name="notificationsActive"
                    className="w-5 h-5 text-primary shrink-0"
                  />
                  <h2
                    id="due-today-heading"
                    className="font-title text-title-md text-on-surface"
                  >
                    {t.today.dueTodayHeading(dueTodayItems.length)}
                  </h2>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t.today.dueTodaySubtitle}
                </p>
              </div>

              <div
                className={`grid gap-md ${
                  dueTodayItems.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {dueTodayItems.map(
                  ({
                    occurrence,
                    reminder,
                    lifecycleStatus,
                    hasSnoozeOverlap,
                  }) => (
                    <ReminderCard
                      key={occurrence.id}
                      reminder={reminder}
                      occurrence={occurrence}
                      displayStatusOverride={lifecycleStatus}
                      overlapNote={
                        hasSnoozeOverlap
                          ? t.reminderCard.overlapSnoozeNote
                          : undefined
                      }
                      hideDetails={state.preferences.hideDetails}
                      footerSlot={
                        reminder.scheduleState === 'active' ? (
                          <Link
                            to={`${ROUTES.reminderDue}?occurrenceId=${encodeURIComponent(occurrence.id)}&id=${encodeURIComponent(reminder.id)}`}
                            state={{
                              occurrenceId: occurrence.id,
                              reminderId: reminder.id,
                            }}
                            onClick={() => stopSpeaking()}
                            className="inline-flex items-center min-h-[44px] font-label text-label-md text-primary hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                          >
                            {t.today.openReminderAction}
                          </Link>
                        ) : undefined
                      }
                    />
                  ),
                )}
              </div>
            </section>
          ) : null}

          {GROUP_ORDER.map((groupKey) => {
            const items = groupedOccurrences[groupKey];
            if (items.length === 0) return null;

            return (
              <section
                key={groupKey}
                aria-labelledby={`${groupKey}-group-heading`}
                className="flex flex-col gap-md"
              >
                <h2
                  id={`${groupKey}-group-heading`}
                  className="font-label text-label-md text-on-surface-variant uppercase tracking-wider"
                >
                  {t.timeGroups[groupKey]}
                </h2>

                <div
                  className={`grid gap-md ${
                    items.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {items.map(
                    ({
                      occurrence,
                      reminder,
                      lifecycleStatus,
                      hasSnoozeOverlap,
                    }) => (
                      <ReminderCard
                        key={occurrence.id}
                        reminder={reminder}
                        occurrence={occurrence}
                        displayStatusOverride={lifecycleStatus}
                        overlapNote={
                          hasSnoozeOverlap
                            ? t.reminderCard.overlapSnoozeNote
                            : undefined
                        }
                        hideDetails={state.preferences.hideDetails}
                        footerSlot={
                          reminder.scheduleState === 'active' &&
                          lifecycleStatus !== 'taken' ? (
                            <Link
                              to={`${ROUTES.reminderDue}?occurrenceId=${encodeURIComponent(occurrence.id)}&id=${encodeURIComponent(reminder.id)}`}
                              state={{
                                occurrenceId: occurrence.id,
                                reminderId: reminder.id,
                              }}
                              onClick={() => stopSpeaking()}
                              className="inline-flex items-center min-h-[44px] font-label text-label-md text-primary hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                            >
                              {t.today.openReminderAction}
                            </Link>
                          ) : undefined
                        }
                      />
                    ),
                  )}
                </div>
              </section>
            );
          })}

          <div className="flex items-center justify-center pt-xs">
            <button
              type="button"
              onClick={() => setPreviewEmpty(true)}
              className="min-h-[44px] px-md py-xs rounded-md font-label text-label-sm text-outline underline hover:text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              {t.today.previewEmptyState}
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
