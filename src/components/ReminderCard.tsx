import type { ReactNode } from 'react';
import { isDemoReminder } from '../data/demoData';
import { translateSourceLabel } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';
import {
  getOccurrenceEffectiveDateKey,
  getOccurrenceEffectiveTime24,
} from '../lib/occurrences';
import { formatRepeatScheduleLabel } from '../lib/repeat';
import { formatDateKeyDisplay, formatTime12Hour } from '../lib/time';
import type {
  Reminder,
  ReminderOccurrence,
  ReminderResponseStatus,
} from '../types/reminder';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';

export interface ReminderCardProps {
  reminder: Reminder;
  /** Optional specific occurrence to display response status, effective time, and date from. */
  occurrence?: ReminderOccurrence;
  /** Optional lifecycle status override (e.g. derived `'due'` for a snoozed or active today reminder). */
  displayStatusOverride?: ReminderResponseStatus;
  /** Optional notice shown when a snoozed occurrence overlaps another scheduled time today. */
  overlapNote?: string;
  /** Optional override for badge mode (e.g. schedule active/paused vs response status). */
  badgeMode?: 'response' | 'schedule';
  /** Heading level preserving sequential document hierarchy (default h3 inside grouped sections). */
  headingLevel?: 'h2' | 'h3';
  /** Optional inline footer action link or controls. */
  footerSlot?: ReactNode;
  /** Optional occurrence timeline / response history panel rendered below the footer bar. */
  extraSlot?: ReactNode;
  /** When true, masks medicine names and dose text on screen while keeping schedule time & status visible. */
  hideDetails?: boolean;
  className?: string;
}

/**
 * Reusable elevated reminder card modeled on Stitch card-elevated and card-action.
 */
export function ReminderCard({
  reminder,
  occurrence,
  displayStatusOverride,
  overlapNote,
  badgeMode = 'response',
  headingLevel = 'h3',
  footerSlot,
  extraSlot,
  hideDetails = false,
  className = '',
}: ReminderCardProps) {
  const HeadingTag = headingLevel;
  const { t, language } = useTranslation();

  const effectiveResponseStatus =
    displayStatusOverride ??
    occurrence?.responseStatus ??
    reminder.responseStatus ??
    'upcoming';
  const effectiveRespondedAt = occurrence?.respondedAt ?? reminder.respondedAt;
  const effectiveBaseTime =
    badgeMode === 'schedule'
      ? reminder.scheduledTime
      : occurrence?.scheduledTime ?? reminder.scheduledTime;
  const effectiveTime24 =
    badgeMode === 'schedule'
      ? reminder.scheduledTime
      : occurrence
        ? getOccurrenceEffectiveTime24(occurrence)
        : reminder.snoozedUntil ?? reminder.scheduledTime;
  const isStoredSnoozed =
    badgeMode !== 'schedule' &&
    (occurrence?.responseStatus === 'snoozed' ||
      effectiveResponseStatus === 'snoozed');
  const effectiveSnoozedUntil = isStoredSnoozed
    ? occurrence?.snoozedUntil ?? reminder.snoozedUntil
    : undefined;
  const effectiveSnoozedDate =
    badgeMode !== 'schedule' && occurrence
      ? getOccurrenceEffectiveDateKey(occurrence)
      : undefined;

  const rawMedicineName =
    badgeMode !== 'schedule' && occurrence?.medicineName
      ? occurrence.medicineName
      : reminder.medicineName;
  const rawDoseText =
    badgeMode !== 'schedule' && occurrence?.doseText
      ? occurrence.doseText
      : reminder.doseText;
  const displayMedicineName = hideDetails
    ? t.hideDetails.maskedMedicine
    : rawMedicineName;
  const displayDoseText = hideDetails
    ? t.hideDetails.maskedDose
    : rawDoseText;
  const displayTime = formatTime12Hour(effectiveTime24);
  const badgeVariant =
    badgeMode === 'schedule' ? reminder.scheduleState : effectiveResponseStatus;
  const isDemo = isDemoReminder(reminder);
  const scheduleDateToFormat =
    badgeMode === 'schedule'
      ? reminder.scheduledDate
      : effectiveSnoozedDate ?? occurrence?.scheduledDate ?? reminder.scheduledDate;
  const hasScheduleDate = Boolean(reminder.scheduledDate);
  const formattedDate = scheduleDateToFormat
    ? formatDateKeyDisplay(scheduleDateToFormat, language)
    : '';

  const isDeferred =
    isStoredSnoozed && Boolean(effectiveSnoozedUntil);

  const hasCrossDaySnoozeOrigin = Boolean(
    isDeferred &&
      occurrence?.snoozedDate &&
      occurrence.snoozedDate !== occurrence.scheduledDate,
  );
  const originalMomentLabel =
    hasCrossDaySnoozeOrigin && occurrence
      ? `${formatDateKeyDisplay(occurrence.scheduledDate, language)}, ${formatTime12Hour(effectiveBaseTime)}`
      : formatTime12Hour(effectiveBaseTime);
  const deferredTargetLabel =
    hasCrossDaySnoozeOrigin && occurrence?.snoozedDate && effectiveSnoozedUntil
      ? `${formatDateKeyDisplay(occurrence.snoozedDate, language)}, ${formatTime12Hour(effectiveSnoozedUntil)}`
      : effectiveSnoozedUntil
        ? formatTime12Hour(effectiveSnoozedUntil)
        : '';

  const localizedSource = translateSourceLabel(t, reminder.sourceLabel);
  const repeatSummary = formatRepeatScheduleLabel(reminder.repeat, t);

  const secondaryNote =
    effectiveResponseStatus === 'taken'
      ? effectiveRespondedAt
        ? t.reminderCard.tappedTakenAt(effectiveRespondedAt)
        : t.history.takenReported
      : effectiveResponseStatus === 'due'
        ? isDeferred && effectiveSnoozedUntil
          ? t.reminderCard.dueSnoozedNote(deferredTargetLabel, originalMomentLabel)
          : t.reminderCard.noResponseYetNote
        : isDeferred && effectiveSnoozedUntil
          ? t.reminderCard.deferredUntil(deferredTargetLabel)
          : effectiveResponseStatus === 'no_response'
            ? t.reminderCard.noResponseYetNote
            : localizedSource;

  return (
    <article
      className={`min-w-0 bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-lg flex flex-col gap-md shadow-whisper ${className}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-xs sm:gap-md min-w-0">
        <div className="flex flex-col gap-xs min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-xs min-w-0">
            <HeadingTag className="font-title text-title-lg text-on-surface min-w-0 max-w-full [overflow-wrap:anywhere]">
              {displayMedicineName}
            </HeadingTag>
            {isDemo ? (
              <StatusBadge
                variant="demo"
                labelOverride={t.common.demoExample}
                compact
              />
            ) : null}
            {badgeMode !== 'schedule' && reminder.scheduleState === 'paused' ? (
              <StatusBadge variant="paused" compact />
            ) : null}
          </div>
          <p className="font-body text-body-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
            {displayDoseText}
          </p>
          <div className="flex flex-wrap items-center gap-x-md gap-y-xs min-w-0">
            <span className="inline-flex items-center gap-xs font-label text-label-sm text-on-surface-variant min-w-0 max-w-full [overflow-wrap:anywhere]">
              <Icon name="repeat" className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="min-w-0">{repeatSummary}</span>
            </span>
            {hasScheduleDate ? (
              <span className="inline-flex items-center gap-xs font-label text-label-sm text-on-surface-variant min-w-0 max-w-full [overflow-wrap:anywhere]">
                <Icon name="today" className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="min-w-0">
                  {reminder.repeat.type === 'once' || badgeMode !== 'schedule'
                    ? t.reminderCard.onceDateLabel(formattedDate)
                    : t.reminderCard.startDateLabel(formattedDate)}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-xs px-sm py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm min-w-0 max-w-full [overflow-wrap:anywhere]">
                <Icon name="info" className="w-3.5 h-3.5 shrink-0" />
                <span className="min-w-0">{t.reminderCard.missingDateBadge}</span>
              </span>
            )}
          </div>
          {!hasScheduleDate ? (
            <p className="font-body text-body-sm text-on-warning-container min-w-0 [overflow-wrap:anywhere]">
              {t.reminderCard.missingDateHint}
            </p>
          ) : null}
          {isDeferred && effectiveSnoozedUntil ? (
            <p className="font-body text-body-sm text-on-warning-container min-w-0 [overflow-wrap:anywhere]">
              {effectiveResponseStatus === 'due'
                ? t.reminderCard.dueSnoozedNote(
                    deferredTargetLabel,
                    originalMomentLabel,
                  )
                : t.reminderCard.deferredOriginal(
                    deferredTargetLabel,
                    originalMomentLabel,
                  )}
            </p>
          ) : null}
          {overlapNote ? (
            <p className="font-body text-body-sm text-on-secondary-container bg-secondary-container/60 rounded-md px-sm py-xs min-w-0 [overflow-wrap:anywhere]">
              {overlapNote}
            </p>
          ) : null}
        </div>

        <span className="font-label text-label-md text-on-surface tabular-nums max-w-full [overflow-wrap:anywhere]">
          {isDemo ? t.reminderCard.sampleTimeLabel(displayTime) : displayTime}
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-sm pt-xs border-t border-outline-variant/60 min-w-0">
        <div className="flex flex-wrap items-center gap-sm min-w-0">
          <StatusBadge variant={badgeVariant} />
          {footerSlot && effectiveResponseStatus === 'due' && !isDeferred ? (
            <span className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
              {t.reminderCard.noResponseYetNote}
            </span>
          ) : null}
        </div>
        {footerSlot ?? (
          <span className="font-body text-body-sm text-outline min-w-0 [overflow-wrap:anywhere]">
            {secondaryNote}
          </span>
        )}
      </div>

      {extraSlot ? (
        <div className="pt-sm border-t border-outline-variant/60 min-w-0">
          {extraSlot}
        </div>
      ) : null}
    </article>
  );
}
