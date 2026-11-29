import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionFeedbackBanner, type ActionFeedbackVariant } from '../components/ActionFeedbackBanner';
import { Button, ButtonLink } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import {
  HideDetailsControl,
  HideDetailsNotice,
} from '../components/HideDetailsControl';
import { Icon } from '../components/Icon';
import { ReminderCard } from '../components/ReminderCard';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
  getOccurrenceLifecycleStatus,
} from '../lib/occurrences';
import {
  formatDateKeyCompactDisplay,
  formatTime12Hour,
  getLocalTodayDateKey,
  timeToMinutes,
} from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { DraftReminder, Reminder, ReminderOccurrence } from '../types/reminder';

const DEFAULT_VISIBLE_OCCURRENCES = 3;

export function RemindersListPage() {
  const navigate = useNavigate();
  const {
    state,
    currentNow,
    setDraftReminder,
    toggleReminderSchedule,
    removeReminder,
    loadDemoScenario,
    resetDemoScenario,
  } = useAppState();
  const { t, language } = useTranslation();

  const [pendingRemove, setPendingRemove] = useState<Reminder | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [statusVariant, setStatusVariant] =
    useState<ActionFeedbackVariant>('success');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const pageHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const lastRemoveButtonRef = useRef<HTMLButtonElement | null>(null);

  const todayKey = getLocalTodayDateKey(currentNow);

  const occurrencesByReminderId = useMemo(() => {
    const map = new Map<string, ReminderOccurrence[]>();
    for (const occ of state.occurrences) {
      const existing = map.get(occ.reminderId);
      if (existing) {
        existing.push(occ);
      } else {
        map.set(occ.reminderId, [occ]);
      }
    }
    return map;
  }, [state.occurrences]);

  const sortedReminders = useMemo(() => {
    return state.reminders
      .slice()
      .sort((a, b) => timeToMinutes(a.scheduledTime) - timeToMinutes(b.scheduledTime));
  }, [state.reminders]);

  const userAddedReminders = useMemo(
    () => sortedReminders.filter((item) => !isDemoReminder(item)),
    [sortedReminders],
  );
  const demoReminders = useMemo(
    () => sortedReminders.filter((item) => isDemoReminder(item)),
    [sortedReminders],
  );

  const handleEdit = (reminder: Reminder) => {
    const editDraft: DraftReminder = {
      editingReminderId: reminder.id,
      medicineName: reminder.medicineName,
      doseText: reminder.doseText,
      scheduledDate: reminder.scheduledDate,
      scheduledTimeText: reminder.scheduledTime,
      scheduledTime24: reminder.scheduledTime,
      repeat: reminder.repeat,
      sourceMethod:
        reminder.sourceLabel === 'Entered by voice' ? 'voice' : 'type',
    };

    setDraftReminder(editDraft);
    navigate(`${ROUTES.addReview}?mode=edit`, {
      state: {
        draftReminder: editDraft,
        inputMethod: editDraft.sourceMethod,
        returnTo: ROUTES.reminders,
      },
    });
  };

  const handleCloseRemoveDialog = () => {
    setPendingRemove(null);
  };

  const handleConfirmRemove = () => {
    if (!pendingRemove) return;
    const { id: idToRemove, medicineName } = pendingRemove;
    lastRemoveButtonRef.current = null;
    setPendingRemove(null);
    const result = removeReminder(idToRemove);
    const labelForBanner = state.preferences.hideDetails
      ? t.hideDetails.maskedMedicine
      : medicineName;
    setStatusVariant(result.persisted ? 'success' : 'warning');
    setStatusAnnouncement(
      result.persisted
        ? t.remindersList.removedAnnouncement(labelForBanner)
        : t.remindersList.removedSessionOnlyAnnouncement(labelForBanner),
    );
    window.requestAnimationFrame(() => {
      pageHeadingRef.current?.focus();
    });
  };

  const renderReminderGroup = (
    title: string,
    items: Reminder[],
    headingId: string,
    headerAction?: React.ReactNode,
  ) => {
    if (items.length === 0) return null;

    return (
      <section aria-labelledby={headingId} className="flex flex-col gap-md">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div className="flex flex-wrap items-center gap-sm">
            <h2
              id={headingId}
              className="font-label text-label-md text-on-surface-variant uppercase tracking-wider"
            >
              {title}
            </h2>
            <span className="font-body text-body-sm text-outline tabular-nums">
              {t.remindersList.countLabel(items.length)}
            </span>
          </div>
          {headerAction}
        </div>

        <div
          className={`grid gap-md ${
            items.length > 1 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {items.map((reminder) => {
            const isPaused = reminder.scheduleState === 'paused';
            const allOccurrences = occurrencesByReminderId.get(reminder.id) ?? [];
            const upcomingOccurrences = allOccurrences.filter((occ) => {
              const effDate = getOccurrenceEffectiveDateKey(occ);
              return (
                effDate >= todayKey &&
                (occ.responseStatus === 'upcoming' ||
                  occ.responseStatus === 'due' ||
                  occ.responseStatus === 'snoozed')
              );
            });
            const historyOccurrences = allOccurrences
              .filter(
                (occ) =>
                  occ.responseStatus === 'taken' ||
                  occ.responseStatus === 'no_response' ||
                  getOccurrenceEffectiveDateKey(occ) < todayKey,
              )
              .slice()
              .reverse();
            const isExpanded = Boolean(expandedCards[reminder.id]);
            const visibleUpcoming = isExpanded
              ? upcomingOccurrences
              : upcomingOccurrences.slice(0, DEFAULT_VISIBLE_OCCURRENCES);
            const visibleHistory = isExpanded
              ? historyOccurrences
              : historyOccurrences.slice(0, DEFAULT_VISIBLE_OCCURRENCES);
            const totalOccurrenceCount =
              upcomingOccurrences.length + historyOccurrences.length;
            const hasMoreThanDefault =
              upcomingOccurrences.length > DEFAULT_VISIBLE_OCCURRENCES ||
              historyOccurrences.length > DEFAULT_VISIBLE_OCCURRENCES;

            const occurrencesSection =
              reminder.scheduledDate &&
              (isPaused || totalOccurrenceCount > 0) ? (
                <div className="flex flex-col gap-sm min-w-0">
                  {isPaused ? (
                    <p className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                      {t.reminderCard.noUpcomingPaused}
                    </p>
                  ) : upcomingOccurrences.length > 0 ? (
                    <div className="flex flex-col gap-xs min-w-0">
                      <span className="font-label text-label-sm uppercase tracking-wider text-outline">
                        {t.reminderCard.upcomingOccurrencesHeading(
                          upcomingOccurrences.length,
                        )}
                      </span>
                      <ul className="flex flex-col gap-xs">
                        {visibleUpcoming.map((occ) => {
                          const effectiveDate = getOccurrenceEffectiveDateKey(occ);
                          const effectiveTime = getOccurrenceEffectiveTime24(occ);
                          const lifecycleStatus = getOccurrenceLifecycleStatus(
                            occ,
                            reminder,
                            currentNow,
                          );
                          const isSnoozed =
                            occ.responseStatus === 'snoozed' &&
                            Boolean(occ.snoozedUntil);
                          const originalOrigin =
                            occ.snoozedDate && occ.snoozedDate !== occ.scheduledDate
                              ? `${formatDateKeyCompactDisplay(occ.scheduledDate, language)}, ${formatTime12Hour(occ.scheduledTime)}`
                              : formatTime12Hour(occ.scheduledTime);
                          return (
                            <li
                              key={occ.id}
                              className="flex flex-wrap items-center justify-between gap-xs rounded-md bg-surface-container-low px-sm py-xs min-w-0"
                            >
                              <div className="flex flex-wrap items-center gap-x-sm gap-y-0.5 min-w-0">
                                <span className="font-label text-label-sm text-on-surface">
                                  {formatDateKeyCompactDisplay(
                                    effectiveDate,
                                    language,
                                  )}
                                </span>
                                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                                  {formatTime12Hour(effectiveTime)}
                                  {isSnoozed
                                    ? ` (${t.reminderCard.deferredOriginal(
                                        formatTime12Hour(occ.snoozedUntil!),
                                        originalOrigin,
                                      )})`
                                    : ''}
                                </span>
                              </div>
                              <StatusBadge variant={lifecycleStatus} compact />
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {historyOccurrences.length > 0 ? (
                    <div className="flex flex-col gap-xs min-w-0">
                      <span className="font-label text-label-sm uppercase tracking-wider text-outline">
                        {t.reminderCard.pastHistoryHeading(
                          historyOccurrences.length,
                        )}
                      </span>
                      <ul className="flex flex-col gap-xs">
                        {visibleHistory.map((occ) => {
                          const snapshotName =
                            occ.medicineName ?? reminder.medicineName;
                          const snapshotDose = occ.doseText ?? reminder.doseText;
                          const snapshotDiffers =
                            snapshotName !== reminder.medicineName ||
                            snapshotDose !== reminder.doseText;
                          const displayHistoryStatus =
                            occ.responseStatus === 'taken' ||
                            occ.responseStatus === 'snoozed'
                              ? occ.responseStatus
                              : 'no_response';
                          return (
                            <li
                              key={occ.id}
                              className="flex flex-wrap items-center justify-between gap-xs rounded-md bg-surface-container-low px-sm py-xs min-w-0"
                            >
                              <div className="flex flex-wrap items-center gap-x-sm gap-y-0.5 min-w-0">
                                <span className="font-label text-label-sm text-on-surface">
                                  {formatDateKeyCompactDisplay(
                                    occ.scheduledDate,
                                    language,
                                  )}
                                </span>
                                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                                  {formatTime12Hour(occ.scheduledTime)}
                                </span>
                                {!state.preferences.hideDetails && snapshotDiffers ? (
                                  <span className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                                    • {snapshotName} ({snapshotDose})
                                  </span>
                                ) : null}
                                {displayHistoryStatus === 'taken' && occ.respondedAt ? (
                                  <span className="font-body text-body-sm text-on-success-container">
                                    • {t.reminderCard.tappedTakenAt(occ.respondedAt)}
                                  </span>
                                ) : null}
                              </div>
                              <StatusBadge variant={displayHistoryStatus} compact />
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {hasMoreThanDefault ? (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCards((prev) => ({
                            ...prev,
                            [reminder.id]: !isExpanded,
                          }))
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex items-center min-h-[44px] font-label text-label-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm"
                      >
                        {isExpanded
                          ? t.reminderCard.showFewerOccurrences
                          : t.reminderCard.showAllOccurrences(totalOccurrenceCount)}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : undefined;

            return (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                badgeMode="schedule"
                hideDetails={state.preferences.hideDetails}
                extraSlot={occurrencesSection}
                footerSlot={
                  <div className="w-full sm:w-auto flex flex-wrap items-center gap-xs sm:gap-sm min-w-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(reminder)}
                      className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-xs min-h-[44px] px-md py-xs rounded-md font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                        !reminder.scheduledDate
                          ? 'bg-primary text-on-primary hover:opacity-95'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <Icon name="edit" className="w-4 h-4 shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {!reminder.scheduledDate
                          ? t.reminderCard.reviewScheduleBtn
                          : t.remindersList.editBtn}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const result = toggleReminderSchedule(reminder.id);
                        const labelForBanner = state.preferences.hideDetails
                          ? t.hideDetails.maskedMedicine
                          : reminder.medicineName;
                        setStatusVariant(result.persisted ? 'success' : 'warning');
                        setStatusAnnouncement(
                          result.persisted
                            ? isPaused
                              ? t.remindersList.resumedAnnouncement(labelForBanner)
                              : t.remindersList.pausedAnnouncement(labelForBanner)
                            : isPaused
                              ? t.remindersList.resumedSessionOnlyAnnouncement(
                                  labelForBanner,
                                )
                              : t.remindersList.pausedSessionOnlyAnnouncement(
                                  labelForBanner,
                                ),
                        );
                      }}
                      aria-pressed={isPaused}
                      className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-xs min-h-[44px] px-md py-xs rounded-md bg-surface-container-low text-on-surface font-label text-label-md hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                    >
                      <Icon
                        name={isPaused ? 'checkCircleOutline' : 'pause'}
                        className="w-4 h-4 shrink-0"
                      />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {isPaused
                          ? t.remindersList.resumeBtn
                          : t.remindersList.pauseBtn}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(event) => {
                        lastRemoveButtonRef.current = event.currentTarget;
                        setPendingRemove(reminder);
                      }}
                      className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-xs min-h-[44px] px-md py-xs rounded-md bg-destructive-container text-on-destructive-container font-label text-label-md hover:bg-destructive hover:text-on-destructive transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                    >
                      <Icon name="delete" className="w-4 h-4 shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{t.remindersList.removeBtn}</span>
                    </button>
                  </div>
                }
              />
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <AppLayout mode="app">
      <section className="flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-md min-w-0">
        <div className="flex flex-col gap-xs min-w-0">
          <h1
            ref={pageHeadingRef}
            tabIndex={-1}
            className="font-headline text-headline-lg text-on-surface [overflow-wrap:anywhere] focus:outline-none"
          >
            {t.remindersList.heading}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
            {t.remindersList.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-xs sm:gap-sm max-w-full">
          <HideDetailsControl />

          <ButtonLink
            to={ROUTES.history}
            variant="secondary"
            size="md"
            leadingIcon="history"
          >
            {t.remindersList.viewHistoryBtn}
          </ButtonLink>

          <ButtonLink
            to={ROUTES.addMethod}
            state={{ freshAdd: true }}
            variant="primary"
            size="md"
            leadingIcon="add"
            onClick={() => setDraftReminder(null)}
          >
            {t.common.addReminder}
          </ButtonLink>
        </div>
      </section>

      <HideDetailsNotice />

      <ActionFeedbackBanner
        variant={statusVariant}
        message={statusAnnouncement}
        onDismiss={() => setStatusAnnouncement('')}
        dismissLabel={t.common.dismiss}
      />

      {sortedReminders.length === 0 ? (
        <EmptyState
          ariaLabel={t.remindersList.emptyAria}
          icon="notificationsNone"
          title={t.remindersList.emptyHeading}
          description={t.remindersList.emptyBody}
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
              <Button
                variant="secondary"
                size="md"
                leadingIcon="science"
                onClick={() => {
                  loadDemoScenario();
                  setStatusAnnouncement(t.common.demoLoadedMessage);
                }}
                className="w-full sm:w-auto"
              >
                {t.common.loadDemoScenario}
              </Button>
            </>
          }
        />
      ) : (
        <div className="flex flex-col gap-xl">
          {renderReminderGroup(
            t.remindersList.addedByYouHeading,
            userAddedReminders,
            'reminders-user-heading',
          )}
          {renderReminderGroup(
            t.remindersList.demoExamplesHeading,
            demoReminders,
            'reminders-demo-heading',
            <Button
              type="button"
              variant="subtle"
              size="sm"
              leadingIcon="refresh"
              onClick={() => {
                resetDemoScenario();
                setStatusAnnouncement(
                  userAddedReminders.length > 0
                    ? t.common.demoResetWithUserMessage
                    : t.common.demoResetEmptyMessage,
                );
              }}
              className="min-h-[44px] px-md"
            >
              {t.common.resetDemo}
            </Button>,
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title={t.remindersList.removeDialogTitle}
        description={
          pendingRemove
            ? t.remindersList.removeDialogBody(
                state.preferences.hideDetails
                  ? t.hideDetails.maskedMedicine
                  : pendingRemove.medicineName,
              )
            : ''
        }
        confirmLabel={t.remindersList.removeBtn}
        cancelLabel={t.remindersList.keepReminderBtn}
        onCancel={handleCloseRemoveDialog}
        onConfirm={handleConfirmRemove}
        returnFocusRef={lastRemoveButtonRef}
      />
    </AppLayout>
  );
}
