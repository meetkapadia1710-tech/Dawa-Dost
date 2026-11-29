import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AddReminderButton } from '../components/AddReminderButton';
import { ButtonLink } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { useTranslation } from '../i18n/useTranslation';
import { getOccurrenceEffectiveTime24 } from '../lib/occurrences';
import {
  addDaysToDateKey,
  formatDateKeyDisplay,
  formatTime12Hour,
  getLocalTodayDateKey,
  parseDateKeyToLocalDate,
  timeToMinutes,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { Reminder, ReminderOccurrence } from '../types/reminder';

type HistoryDisplayStatus = 'taken' | 'snoozed' | 'no_response';

interface HistoryEntry {
  occurrence: ReminderOccurrence;
  reminder: Reminder;
  status: HistoryDisplayStatus;
}

interface HistoryDateGroup {
  dateKey: string;
  entries: HistoryEntry[];
}

function getHistoryStatus(occ: ReminderOccurrence): HistoryDisplayStatus {
  if (occ.responseStatus === 'taken') return 'taken';
  if (occ.responseStatus === 'snoozed' && occ.snoozedUntil) return 'snoozed';
  return 'no_response';
}

function formatHistoryDateHeading(
  dateKey: string,
  todayKey: string,
  yesterdayKey: string,
  language: 'en' | 'hi',
  todayWord: string,
  yesterdayWord: string,
): string {
  const localDate = parseDateKeyToLocalDate(dateKey);
  const formatted = localDate
    ? (() => {
        try {
          return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }).format(localDate);
        } catch {
          return formatDateKeyDisplay(dateKey, language);
        }
      })()
    : formatDateKeyDisplay(dateKey, language);

  if (dateKey === todayKey) return `${todayWord} • ${formatted}`;
  if (dateKey === yesterdayKey) return `${yesterdayWord} • ${formatted}`;
  return formatted;
}

export function HistoryPage() {
  const { state, storageHealth, currentNow } = useAppState();
  const { t, language } = useTranslation();
  const isSessionOnlyStorage =
    storageHealth.mode !== 'ok' || storageHealth.hasSessionOnlyChanges;

  const todayKey = getLocalTodayDateKey(currentNow);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const currentMinutes = currentNow.getHours() * 60 + currentNow.getMinutes();

  const dateGroups = useMemo<HistoryDateGroup[]>(() => {
    const reminderById = new Map<string, Reminder>(
      state.reminders.map((r) => [r.id, r]),
    );

    const pastEntries: HistoryEntry[] = [];
    for (const occ of state.occurrences) {
      const reminder = reminderById.get(occ.reminderId);
      if (!reminder) continue;

      const isPriorDay = occ.scheduledDate < todayKey;
      const isTodayPastOrResponded =
        occ.scheduledDate === todayKey &&
        (occ.responseStatus !== 'upcoming' ||
          timeToMinutes(occ.scheduledTime) <= currentMinutes);

      if (!isPriorDay && !isTodayPastOrResponded) continue;

      pastEntries.push({
        occurrence: occ,
        reminder,
        status: getHistoryStatus(occ),
      });
    }

    // Reverse chronological order: newest date first, latest scheduled time first within a date.
    pastEntries.sort((a, b) => {
      if (a.occurrence.scheduledDate !== b.occurrence.scheduledDate) {
        return a.occurrence.scheduledDate > b.occurrence.scheduledDate ? -1 : 1;
      }
      const schedDiff =
        timeToMinutes(b.occurrence.scheduledTime) -
        timeToMinutes(a.occurrence.scheduledTime);
      if (schedDiff !== 0) return schedDiff;

      const effDiff =
        timeToMinutes(getOccurrenceEffectiveTime24(b.occurrence)) -
        timeToMinutes(getOccurrenceEffectiveTime24(a.occurrence));
      if (effDiff !== 0) return effDiff;

      return b.occurrence.id.localeCompare(a.occurrence.id);
    });

    const grouped = new Map<string, HistoryEntry[]>();
    for (const entry of pastEntries) {
      const existing = grouped.get(entry.occurrence.scheduledDate);
      if (existing) {
        existing.push(entry);
      } else {
        grouped.set(entry.occurrence.scheduledDate, [entry]);
      }
    }

    return Array.from(grouped.entries()).map(([dateKey, entries]) => ({
      dateKey,
      entries,
    }));
  }, [currentMinutes, state.occurrences, state.reminders, todayKey]);

  return (
    <AppLayout mode="app">
      <div className="flex flex-col gap-sm min-w-0">
        <div>
          <Link
            to={ROUTES.reminders}
            className="inline-flex items-center gap-xs min-h-[44px] max-w-full pr-md rounded-md font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Icon name="arrowBack" className="w-4 h-4 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.history.backToReminders}</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
            {t.history.heading}
          </h1>
          <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
            <Icon name="devices" className="w-3.5 h-3.5 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {isSessionOnlyStorage
                ? t.history.sessionOnlyBadge
                : t.history.localBadge}
            </span>
          </span>
        </div>

        <p className="font-body text-body-md text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
          {t.history.subtitle}
        </p>

        <div className="sm:hidden pt-xs">
          <AddReminderButton className="shadow-whisper" />
        </div>
      </div>

      <InfoAlert tone="info" icon="info">
        {t.history.localTruthNote}
      </InfoAlert>

      {dateGroups.length === 0 ? (
        <EmptyState
          ariaLabel={t.history.emptyAria}
          icon="eventNote"
          title={t.history.emptyHeading}
          description={t.history.emptyBody}
          actions={
            <>
              <ButtonLink
                to={ROUTES.reminders}
                variant="primary"
                size="md"
                leadingIcon="notifications"
                className="w-full sm:w-auto"
              >
                {t.common.openReminders}
              </ButtonLink>
              <ButtonLink
                to={ROUTES.today}
                variant="secondary"
                size="md"
                leadingIcon="today"
                className="w-full sm:w-auto"
              >
                {t.common.backToToday}
              </ButtonLink>
            </>
          }
        />
      ) : (
        <div className="flex flex-col gap-xl">
          {dateGroups.map((group) => {
            const headingId = `history-date-${group.dateKey}`;
            const dateHeading = formatHistoryDateHeading(
              group.dateKey,
              todayKey,
              yesterdayKey,
              language,
              t.history.todayWord,
              t.history.yesterdayWord,
            );

            return (
              <section
                key={group.dateKey}
                aria-labelledby={headingId}
                className="flex flex-col gap-md"
              >
                <h2
                  id={headingId}
                  className="font-label text-label-md text-on-surface-variant uppercase tracking-wider"
                >
                  {dateHeading}
                </h2>

                <ul
                  className={`grid gap-md ${
                    group.entries.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {group.entries.map(({ occurrence, reminder, status }) => {
                    const isDemo = isDemoReminder(reminder);
                    const snapshotMedicineName =
                      occurrence.medicineName ?? reminder.medicineName;
                    const snapshotDoseText =
                      occurrence.doseText ?? reminder.doseText;
                    const scheduledTimeDisplay = formatTime12Hour(
                      occurrence.scheduledTime,
                    );
                    const snoozedTimeDisplay = occurrence.snoozedUntil
                      ? occurrence.snoozedDate &&
                        occurrence.snoozedDate !== occurrence.scheduledDate
                        ? `${formatDateKeyDisplay(occurrence.snoozedDate, language)}, ${formatTime12Hour(occurrence.snoozedUntil)}`
                        : formatTime12Hour(occurrence.snoozedUntil)
                      : '';

                    const statusDescription =
                      status === 'taken'
                        ? occurrence.respondedAt
                          ? t.history.takenReportedWithTime(occurrence.respondedAt)
                          : t.history.takenReported
                        : status === 'snoozed' && snoozedTimeDisplay
                          ? t.history.remindLaterWithTime(snoozedTimeDisplay)
                          : t.history.noResponseYet;

                    return (
                      <li key={occurrence.id}>
                        <article className="min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-lg flex flex-col gap-sm shadow-whisper">
                          <header className="flex flex-wrap items-start justify-between gap-xs sm:gap-md min-w-0">
                            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-xs min-w-0">
                                <h3 className="font-title text-title-md text-on-surface min-w-0 max-w-full [overflow-wrap:anywhere]">
                                  {snapshotMedicineName}
                                </h3>
                                {isDemo ? (
                                  <StatusBadge
                                    variant="demo"
                                    labelOverride={t.common.demoExample}
                                    compact
                                  />
                                ) : null}
                                {reminder.scheduleState === 'paused' ? (
                                  <StatusBadge variant="paused" compact />
                                ) : null}
                              </div>
                              <p className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                                {snapshotDoseText}
                              </p>
                            </div>

                            <span className="inline-flex items-center gap-xs max-w-full font-label text-label-md text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
                              <Icon
                                name="schedule"
                                className="w-4 h-4 text-primary shrink-0"
                              />
                              <span className="min-w-0">
                                {t.history.scheduledTimeLabel(
                                  isDemo
                                    ? t.reminderCard.sampleTimeLabel(
                                        scheduledTimeDisplay,
                                      )
                                    : scheduledTimeDisplay,
                                )}
                              </span>
                            </span>
                          </header>

                          <div className="flex flex-wrap items-center justify-between gap-sm pt-xs border-t border-outline-variant/60 min-w-0">
                            <StatusBadge variant={status} compact />
                            <span
                              className={`font-body text-body-sm min-w-0 [overflow-wrap:anywhere] ${
                                status === 'taken'
                                  ? 'text-on-success-container'
                                  : status === 'snoozed'
                                    ? 'text-on-warning-container tabular-nums'
                                    : 'text-outline'
                              }`}
                            >
                              {statusDescription}
                            </span>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
