import { useMemo, useState, type ReactNode } from 'react';
import { ActionFeedbackBanner } from '../components/ActionFeedbackBanner';
import { AddReminderButton } from '../components/AddReminderButton';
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
import { useAppState } from '../context/AppStateContext';
import { isDemoProfileName, isDemoReminder } from '../data/demoData';
import type { Messages } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  getOccurrenceLifecycleStatus,
} from '../lib/occurrences';
import { formatTime12Hour, getLocalTodayDateKey, timeToMinutes } from '../lib/time';
import { ROUTES } from '../routes/screens';
import type {
  Reminder,
  ReminderOccurrence,
  ReminderResponseStatus,
} from '../types/reminder';

interface CaregiverTodayItem {
  occurrence: ReminderOccurrence;
  reminder: Reminder;
  lifecycleStatus: ReminderResponseStatus;
  hasSnoozeOverlap: boolean;
}

function buildCaregiverSummary(items: CaregiverTodayItem[], t: Messages): string {
  if (items.length === 0) {
    return t.family.noActiveScheduled;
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
    t.family.summaryToday(total),
    ...(dueCount > 0 ? [t.today.summaryDue(dueCount)] : []),
    t.family.summaryTaken(takenCount),
  ];

  if (upcomingCount > 0) {
    parts.push(t.family.summaryUpcoming(upcomingCount));
  }
  if (deferredCount > 0) {
    parts.push(t.family.summaryDeferred(deferredCount));
  }
  if (noResponseCount > 0) {
    parts.push(t.family.summaryNoResponse(noResponseCount));
  }

  return parts.join(' • ');
}

function renderCaregiverResponseNote(
  occurrence: ReminderOccurrence,
  lifecycleStatus: ReminderResponseStatus,
  t: Messages,
): ReactNode {
  switch (lifecycleStatus) {
    case 'taken':
      return (
        <span className="font-body text-body-sm text-on-success-container">
          {occurrence.respondedAt
            ? t.family.responses.takenAt(occurrence.respondedAt)
            : t.family.responses.takenPlain}
        </span>
      );
    case 'due':
      if (occurrence.responseStatus === 'snoozed' && occurrence.snoozedUntil) {
        return (
          <span className="font-body text-body-sm text-primary font-medium tabular-nums">
            {t.family.responses.dueSnoozed(
              formatTime12Hour(occurrence.snoozedUntil),
              formatTime12Hour(occurrence.scheduledTime),
            )}
          </span>
        );
      }
      return (
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {t.family.responses.dueUnanswered(
            formatTime12Hour(occurrence.scheduledTime),
          )}
        </span>
      );
    case 'snoozed':
      return (
        <span className="font-body text-body-sm text-on-warning-container tabular-nums">
          {occurrence.snoozedUntil
            ? t.family.responses.snoozedTime(
                formatTime12Hour(occurrence.snoozedUntil),
                occurrence.respondedAt,
              )
            : t.family.responses.snoozedPlain}
        </span>
      );
    case 'upcoming':
      return (
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {t.family.responses.upcomingAt(
            formatTime12Hour(occurrence.scheduledTime),
          )}
        </span>
      );
    case 'no_response':
      return (
        <span className="font-body text-body-sm text-outline">
          {t.family.responses.noResponse}
        </span>
      );
  }
}

export function FamilyCaregiverPage() {
  const {
    state,
    currentNow,
    loadDemoScenario,
    resetDemoScenario,
    setDraftReminder,
  } = useAppState();
  const { t } = useTranslation();
  const [demoFeedback, setDemoFeedback] = useState('');
  const memberName = state.preferences.memberDisplayName.trim();
  const hasProfile = memberName.length > 0 || state.reminders.length > 0;
  const displayMemberName = memberName || t.caregiverSetup.neutralFallbackName;
  const hasDemoContent =
    state.reminders.some(isDemoReminder) || isDemoProfileName(memberName);
  const hasUserReminders = state.reminders.some((r) => !isDemoReminder(r));
  const todayKey = getLocalTodayDateKey(currentNow);

  const sortedTodayItems = useMemo<CaregiverTodayItem[]>(() => {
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
      rawItems.push({
        occurrence: occ,
        reminder,
        lifecycleStatus: getOccurrenceLifecycleStatus(occ, reminder, currentNow),
        effectiveTime24: getOccurrenceEffectiveTime24(occ),
      });
    }

    const activeByTime = new Map<string, typeof rawItems>();
    for (const entry of rawItems) {
      if (
        entry.lifecycleStatus === 'taken' ||
        entry.lifecycleStatus === 'no_response'
      ) {
        continue;
      }
      const list = activeByTime.get(entry.effectiveTime24);
      if (list) list.push(entry);
      else activeByTime.set(entry.effectiveTime24, [entry]);
    }

    return rawItems
      .map((entry) => {
        const bucket = activeByTime.get(entry.effectiveTime24) ?? [];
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
        const primaryDiff =
          timeToMinutes(getOccurrenceEffectiveTime24(a.occurrence)) -
          timeToMinutes(getOccurrenceEffectiveTime24(b.occurrence));
        if (primaryDiff !== 0) return primaryDiff;
        return (
          timeToMinutes(a.occurrence.scheduledTime) -
          timeToMinutes(b.occurrence.scheduledTime)
        );
      });
  }, [currentNow, state.occurrences, state.reminders, todayKey]);

  const unscheduledReminders = useMemo(
    () => state.reminders.filter((item) => !item.scheduledDate),
    [state.reminders],
  );
  const scheduledReminders = useMemo(
    () => state.reminders.filter((item) => Boolean(item.scheduledDate)),
    [state.reminders],
  );
  const hasPausedOnly =
    scheduledReminders.length > 0 &&
    sortedTodayItems.length === 0 &&
    scheduledReminders.every((item) => item.scheduleState === 'paused');
  const hasOtherDaysOnly =
    scheduledReminders.length > 0 &&
    sortedTodayItems.length === 0 &&
    !hasPausedOnly;
  const hasUnscheduledOnly =
    scheduledReminders.length === 0 &&
    sortedTodayItems.length === 0 &&
    unscheduledReminders.length > 0;
  const summaryText = buildCaregiverSummary(sortedTodayItems, t);

  return (
    <AppLayout mode="app">
      {/* Page Title & Same-Device Badge */}
      <section className="flex flex-col gap-sm min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
            {t.family.heading}
          </h1>
          <div className="flex flex-wrap items-center gap-xs max-w-full">
            <HideDetailsControl />
            <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
              <Icon name="devices" className="w-3.5 h-3.5 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{t.family.demoDeviceBadge}</span>
            </span>
          </div>
        </div>

        <p className="font-body text-body-md text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
          {hasProfile
            ? t.family.subtitleWithMember(displayMemberName)
            : t.family.subtitleNoMember}
        </p>

        <div className="sm:hidden pt-xs">
          <AddReminderButton className="shadow-whisper" />
        </div>
      </section>

      <HideDetailsNotice />

      {/* Clear Local-Only / Same-Device Demo Notice */}
      <InfoAlert tone="info" icon="info">
        {t.family.demoNotice}
      </InfoAlert>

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

      {/* Empty State when No Profile or No Active Reminders Exist */}
      {!hasProfile || sortedTodayItems.length === 0 ? (
        <EmptyState
          ariaLabel={t.family.emptyAria}
          icon={!hasProfile ? 'person' : 'notificationsNone'}
          title={
            !hasProfile
              ? t.family.noProfileHeading
              : hasPausedOnly
                ? t.family.allPausedHeading
                : hasOtherDaysOnly
                  ? t.family.otherDaysHeading
                  : hasUnscheduledOnly
                    ? t.today.unscheduledBannerTitle(unscheduledReminders.length)
                    : t.family.emptyRemindersHeading
          }
          description={
            !hasProfile
              ? t.family.noProfileBody
              : hasPausedOnly
                ? t.family.allPausedBody(displayMemberName)
                : hasOtherDaysOnly
                  ? t.family.otherDaysBody(displayMemberName)
                  : hasUnscheduledOnly
                    ? t.today.unscheduledBannerBody
                    : t.family.emptyRemindersBody(displayMemberName)
          }
          actions={
            !hasProfile ? (
              <>
                <ButtonLink
                  to={ROUTES.caregiverSetup}
                  state={{ returnTo: ROUTES.family }}
                  variant="primary"
                  size="md"
                  leadingIcon="person"
                  className="w-full sm:w-auto"
                >
                  {t.family.openCaregiverSetup}
                </ButtonLink>
                <ButtonLink
                  to={ROUTES.addMethod}
                  state={{ freshAdd: true }}
                  onClick={() => setDraftReminder(null)}
                  variant="secondary"
                  size="md"
                  leadingIcon="mic"
                  className="hidden sm:inline-flex sm:w-auto"
                >
                  {t.common.addReminder}
                </ButtonLink>
                {state.reminders.length === 0 ? (
                  <Button
                    variant="subtle"
                    size="md"
                    leadingIcon="science"
                    onClick={() => {
                      loadDemoScenario();
                      setDemoFeedback(t.common.demoLoadedMessage);
                    }}
                    className="w-full sm:w-auto"
                  >
                    {t.common.loadDemoScenario}
                  </Button>
                ) : null}
              </>
            ) : (
              <>
                <ButtonLink
                  to={ROUTES.addMethod}
                  state={{ freshAdd: true }}
                  onClick={() => setDraftReminder(null)}
                  variant="primary"
                  size="md"
                  leadingIcon="mic"
                  className="hidden sm:inline-flex sm:w-auto"
                >
                  {t.common.addReminder}
                </ButtonLink>
                <ButtonLink
                  to={
                    hasPausedOnly || hasOtherDaysOnly || hasUnscheduledOnly
                      ? ROUTES.reminders
                      : ROUTES.caregiverSetup
                  }
                  state={
                    hasPausedOnly || hasOtherDaysOnly || hasUnscheduledOnly
                      ? undefined
                      : { returnTo: ROUTES.family }
                  }
                  variant="secondary"
                  size="md"
                  className="w-full sm:w-auto"
                >
                  {hasPausedOnly || hasOtherDaysOnly || hasUnscheduledOnly
                    ? t.common.openReminders
                    : t.family.caregiverSetup}
                </ButtonLink>
                {!hasPausedOnly && !hasOtherDaysOnly && !hasUnscheduledOnly ? (
                  <Button
                    variant="subtle"
                    size="md"
                    leadingIcon="science"
                    onClick={() => {
                      loadDemoScenario();
                      setDemoFeedback(t.common.demoLoadedMessage);
                    }}
                    className="w-full sm:w-auto"
                  >
                    {t.common.loadDemoScenario}
                  </Button>
                ) : null}
              </>
            )
          }
        />
      ) : (
        <>
          <section
            aria-label={t.family.summaryAria}
            className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-lg flex flex-col md:flex-row md:items-center justify-between gap-md min-w-0 shadow-whisper"
          >
            <div className="flex items-start gap-sm sm:gap-md min-w-0 flex-1">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container shrink-0">
                <Icon name="group" className="w-5 h-5" />
              </span>
              <div className="flex flex-col gap-xs min-w-0 flex-1">
                <h2 className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]">
                  {t.family.recordedActivityHeading(displayMemberName)}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {summaryText}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-sm max-w-full md:shrink-0">
              <ButtonLink
                to={ROUTES.today}
                variant="secondary"
                size="sm"
                leadingIcon="today"
                className="w-full sm:w-auto min-h-[44px] px-lg"
              >
                {t.family.openToday}
              </ButtonLink>
              {hasDemoContent ? (
                <Button
                  type="button"
                  variant="subtle"
                  size="sm"
                  leadingIcon="refresh"
                  onClick={() => {
                    resetDemoScenario();
                    setDemoFeedback(
                      hasUserReminders
                        ? t.common.demoResetWithUserMessage
                        : t.common.demoResetEmptyMessage,
                    );
                  }}
                  className="w-full sm:w-auto min-h-[44px] px-md"
                >
                  {t.common.resetDemo}
                </Button>
              ) : null}
            </div>
          </section>

          <section
            aria-labelledby="family-reminders-heading"
            className="flex flex-col gap-md min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-xs min-w-0">
              <h2
                id="family-reminders-heading"
                className="font-label text-label-md text-on-surface-variant uppercase tracking-wider [overflow-wrap:anywhere]"
              >
                {t.family.listHeading}
              </h2>
              <span className="font-body text-body-sm text-outline [overflow-wrap:anywhere]">
                {t.family.localRecordNote}
              </span>
            </div>

            <ul
              className={`grid gap-md ${
                sortedTodayItems.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {sortedTodayItems.map(
                ({
                  occurrence,
                  reminder,
                  lifecycleStatus,
                  hasSnoozeOverlap,
                }) => (
                  <li key={occurrence.id}>
                    <ReminderCard
                      reminder={reminder}
                      occurrence={occurrence}
                      displayStatusOverride={lifecycleStatus}
                      overlapNote={
                        hasSnoozeOverlap
                          ? t.reminderCard.overlapSnoozeNote
                          : undefined
                      }
                      hideDetails={state.preferences.hideDetails}
                      footerSlot={renderCaregiverResponseNote(
                        occurrence,
                        lifecycleStatus,
                        t,
                      )}
                    />
                  </li>
                ),
              )}
            </ul>
          </section>
        </>
      )}
    </AppLayout>
  );
}
