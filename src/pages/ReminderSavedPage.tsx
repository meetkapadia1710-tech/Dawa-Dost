import { useLocation } from 'react-router-dom';
import { ActionFeedbackBanner } from '../components/ActionFeedbackBanner';
import { ButtonLink } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { useTranslation } from '../i18n/useTranslation';
import { formatRepeatScheduleLabel } from '../lib/repeat';
import { formatDateKeyDisplay, formatTime12Hour } from '../lib/time';
import { ROUTES } from '../routes/screens';
import type { StorageFailureReason } from '../lib/storage';
import type { Reminder } from '../types/reminder';

interface ReminderSavedLocationState {
  savedReminder?: Reminder;
  savedReminderId?: string;
  isEdit?: boolean;
  persisted?: boolean;
  storageIssue?: StorageFailureReason | null;
}

export function ReminderSavedPage() {
  const location = useLocation();
  const { state, storageHealth, setDraftReminder } = useAppState();
  const { t, language } = useTranslation();

  const navState = (location.state as ReminderSavedLocationState | null) ?? null;
  const targetId =
    navState?.savedReminderId ??
    navState?.savedReminder?.id ??
    state.lastSavedReminderId;
  const savedReminder =
    (targetId
      ? state.reminders.find((item) => item.id === targetId) ?? null
      : null) ??
    navState?.savedReminder ??
    null;
  const isEdit = Boolean(navState?.isEdit);
  const persisted =
    storageHealth.mode === 'ok' &&
    !storageHealth.hasSessionOnlyChanges &&
    navState?.persisted !== false;
  const effectiveIssue =
    navState?.storageIssue ??
    (storageHealth.mode !== 'ok' ? storageHealth.reason : null);

  const sessionOnlySubtitle =
    storageHealth.mode === 'corrupt'
      ? t.reminderSaved.subtitleSessionOnlyCorrupt
      : effectiveIssue === 'full'
        ? t.reminderSaved.subtitleSessionOnlyFull
        : t.reminderSaved.subtitleSessionOnlyUnavailable;

  return (
    <AppLayout mode="flow" flowHeader={{}}>
      <div className="flex-1 flex flex-col justify-between gap-2xl my-md">
        {/* Confirmation Content */}
        <section
          aria-label={t.reminderSaved.sectionAria}
          className="flex flex-col items-center text-center gap-xl my-auto py-md"
        >
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-whisper ${
              persisted
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            <Icon
              name={persisted ? 'checkCircle' : 'info'}
              filled={persisted}
              className="w-11 h-11"
            />
          </div>

          <div className="flex flex-col gap-sm">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface [overflow-wrap:anywhere]">
              {persisted
                ? isEdit
                  ? t.reminderSaved.updatedHeading
                  : t.reminderSaved.heading
                : isEdit
                  ? t.reminderSaved.sessionOnlyUpdatedHeading
                  : t.reminderSaved.sessionOnlyHeading}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-md [overflow-wrap:anywhere]">
              {savedReminder
                ? !persisted
                  ? sessionOnlySubtitle
                  : savedReminder.scheduleState === 'paused'
                    ? t.reminderSaved.subtitlePaused
                    : t.reminderSaved.subtitleSaved
                : t.reminderSaved.subtitleEmpty}
            </p>
          </div>

          <ActionFeedbackBanner
            variant={persisted ? 'success' : 'warning'}
            message={
              savedReminder
                ? persisted
                  ? isEdit
                    ? t.reminderSaved.updatedBanner(savedReminder.medicineName)
                    : t.reminderSaved.savedBanner(savedReminder.medicineName)
                  : isEdit
                    ? t.reminderSaved.sessionOnlyUpdatedBanner(
                        savedReminder.medicineName,
                      )
                    : t.reminderSaved.sessionOnlyBanner(
                        savedReminder.medicineName,
                      )
                : ''
            }
            className="text-left"
          />

          {savedReminder ? (
            <article
              aria-label={t.reminderSaved.cardAria}
              className="w-full min-w-0 text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-md shadow-whisper"
            >
              <header className="flex flex-wrap items-start justify-between gap-sm sm:gap-md min-w-0">
                <div className="flex flex-col gap-xs min-w-0 flex-1">
                  <span className="font-mono text-label-sm text-primary [overflow-wrap:anywhere]">
                    {isDemoReminder(savedReminder)
                      ? t.reminderSaved.demoTag
                      : persisted
                        ? t.reminderSaved.userTag
                        : t.reminderSaved.userSessionOnlyTag}
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
                    {savedReminder.medicineName}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                    {savedReminder.doseText}
                  </p>
                </div>

                  <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md tabular-nums">
                    <Icon name="schedule" className="w-4 h-4 shrink-0" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{formatTime12Hour(savedReminder.scheduledTime)}</span>
                  </span>
                </header>

                <div className="pt-sm border-t border-outline-variant/60 flex flex-wrap items-center gap-sm min-w-0">
                  {savedReminder.scheduledDate ? (
                    <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface">
                      <Icon name="today" className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {savedReminder.repeat.type === 'once'
                          ? t.reminderSaved.dateFieldLabel
                          : t.reminderSaved.startDateFieldLabel}
                        : {formatDateKeyDisplay(savedReminder.scheduledDate, language)}
                      </span>
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-primary-container/60 text-on-primary-container font-label text-label-sm">
                    <Icon name="repeat" className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {t.reminderSaved.repeatFieldLabel}:{' '}
                      {formatRepeatScheduleLabel(savedReminder.repeat, t)}
                    </span>
                  </span>
                  {savedReminder.scheduleState === 'paused' ? (
                    <StatusBadge variant="paused" compact />
                  ) : null}
                </div>
              </article>
          ) : (
            <EmptyState
              icon="notificationsNone"
              title={t.reminderSaved.emptyTitle}
              description={t.reminderSaved.emptyBody}
            />
          )}
        </section>

        {/* Actions Footer */}
        <div className="flex flex-col gap-md">
          <ButtonLink to={ROUTES.today} variant="primary" size="lg" fullWidth>
            {t.common.viewToday}
          </ButtonLink>

          <ButtonLink
            to={ROUTES.addMethod}
            state={{ freshAdd: true }}
            variant="secondary"
            size="md"
            fullWidth
            leadingIcon="add"
            onClick={() => setDraftReminder(null)}
          >
            {t.reminderSaved.addAnother}
          </ButtonLink>
        </div>
      </div>
    </AppLayout>
  );
}
