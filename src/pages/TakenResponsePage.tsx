import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Icon } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { isDemoReminder } from '../data/demoData';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveTime24,
  resolveTargetOccurrence,
} from '../lib/occurrences';
import { formatDateKeyDisplay, formatTime12Hour } from '../lib/time';
import { ROUTES } from '../routes/screens';

interface TakenResponseLocationState {
  occurrenceId?: string;
  reminderId?: string;
}

export function TakenResponsePage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { state, storageHealth, markOccurrenceTaken } = useAppState();
  const { t, language } = useTranslation();

  const navState = (location.state as TakenResponseLocationState | null) ?? null;
  const requestedOccurrenceId =
    searchParams.get('occurrenceId') ?? navState?.occurrenceId ?? null;
  const requestedReminderId =
    searchParams.get('id') ?? navState?.reminderId ?? null;

  const resolved =
    requestedOccurrenceId || requestedReminderId
      ? resolveTargetOccurrence(state.occurrences, state.reminders, {
          occurrenceId: requestedOccurrenceId,
          reminderId: requestedReminderId,
        })
      : null;

  const targetOccurrence = resolved?.occurrence ?? null;
  const targetReminder = resolved?.reminder ?? null;

  useEffect(() => {
    if (!targetOccurrence) return;
    markOccurrenceTaken(targetOccurrence.id);
  }, [markOccurrenceTaken, targetOccurrence]);

  if (!targetReminder || !targetOccurrence) {
    return (
      <AppLayout mode="flow" flowHeader={{}}>
        <div className="flex-1 flex flex-col justify-between gap-2xl my-md">
          <section
            aria-label={t.takenResponse.notFoundAria}
            className="flex flex-col items-center text-center gap-lg sm:gap-xl my-auto py-xl bg-surface-container-lowest border border-outline-variant rounded-lg p-lg sm:p-2xl shadow-whisper min-w-0"
          >
            <div className="w-16 h-16 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <Icon name="info" className="w-8 h-8" />
            </div>

            <div className="flex flex-col gap-sm max-w-sm min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]">
                {t.takenResponse.notFoundHeading}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
                {t.takenResponse.notFoundBody}
              </p>
            </div>
          </section>

          <div>
            <ButtonLink
              to={ROUTES.today}
              variant="primary"
              size="lg"
              fullWidth
              leadingIcon="today"
            >
              {t.common.backToToday}
            </ButtonLink>
          </div>
        </div>
      </AppLayout>
    );
  }

  const isDemo = isDemoReminder(targetReminder);
  const displayTime = formatTime12Hour(
    getOccurrenceEffectiveTime24(targetOccurrence),
  );
  const occurrenceDateDisplay = formatDateKeyDisplay(
    targetOccurrence.scheduledDate,
    language,
  );
  const scheduledTimeDisplay = isDemo
    ? t.reminderCard.sampleTimeLabel(displayTime)
    : displayTime;

  const persisted =
    storageHealth.mode === 'ok' && !storageHealth.hasSessionOnlyChanges;

  return (
    <AppLayout mode="flow" flowHeader={{}}>
      <div className="flex-1 flex flex-col justify-between gap-2xl my-md">
        <section
          aria-label={t.takenResponse.recordedAria}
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

          <div className="w-full min-w-0 flex flex-col items-center gap-sm">
            {isDemo ? (
              <StatusBadge
                variant="demo"
                labelOverride={t.common.demoExample}
                compact
              />
            ) : null}
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
              {persisted
                ? t.takenResponse.recordedHeading
                : t.takenResponse.sessionOnlyHeading}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-md mx-auto [overflow-wrap:anywhere]">
              {t.takenResponse.recordedSubline(targetReminder.medicineName)}
            </p>
          </div>

          {/* Neutral Response Details Card */}
          <div
            aria-label={t.takenResponse.detailsAria}
            className="w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-sm shadow-whisper text-left"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs sm:gap-md min-w-0">
              <span className="font-body text-body-md text-on-surface-variant shrink-0">
                {t.takenResponse.medicineField}
              </span>
              <span className="font-title text-title-md text-on-surface sm:text-right min-w-0 [overflow-wrap:anywhere]">
                {targetReminder.medicineName}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs sm:gap-md pt-sm border-t border-outline-variant/60 min-w-0">
              <span className="font-body text-body-md text-on-surface-variant shrink-0">
                {t.takenResponse.occurrenceDateField}
              </span>
              <span className="font-title text-title-md text-on-surface sm:text-right min-w-0 [overflow-wrap:anywhere]">
                {occurrenceDateDisplay}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs sm:gap-md pt-sm border-t border-outline-variant/60 min-w-0">
              <span className="font-body text-body-md text-on-surface-variant shrink-0">
                {t.takenResponse.scheduledTimeField}
              </span>
              <span className="font-title text-title-md text-on-surface tabular-nums sm:text-right min-w-0 [overflow-wrap:anywhere]">
                {scheduledTimeDisplay}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs sm:gap-md pt-sm border-t border-outline-variant/60 min-w-0">
              <span className="font-body text-body-md text-on-surface-variant shrink-0">
                {t.takenResponse.recordedAtField}
              </span>
              <span className="font-title text-title-md text-on-surface tabular-nums sm:text-right min-w-0 [overflow-wrap:anywhere]">
                {targetOccurrence.respondedAt ?? t.takenResponse.justNow}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-xs sm:gap-md pt-sm border-t border-outline-variant/60 min-w-0">
              <span className="font-body text-body-sm text-outline shrink-0">
                {t.takenResponse.recordedFromField}
              </span>
              <span className="font-label text-label-md text-on-surface sm:text-right min-w-0 [overflow-wrap:anywhere]">
                {t.takenResponse.recordedFromValue}
              </span>
            </div>
          </div>

          {!persisted ? (
            <InfoAlert tone="warning" icon="info" className="w-full text-left">
              {t.takenResponse.sessionOnlyNote}
            </InfoAlert>
          ) : null}

          <InfoAlert tone="neutral" icon="info" className="w-full text-left">
            {t.takenResponse.demoNote}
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
