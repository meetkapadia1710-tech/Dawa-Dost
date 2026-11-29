import { useTranslation } from '../i18n/useTranslation';
import { getStatusLabel } from '../i18n/translations';
import { Icon, type IconName } from './Icon';
import type { ReminderResponseStatus, ReminderScheduleState } from '../types/reminder';

export type StatusBadgeVariant =
  | ReminderResponseStatus
  | ReminderScheduleState
  | 'demo';

interface BadgeConfig {
  icon: IconName;
  filledIcon?: boolean;
  classes: string;
}

const BADGE_MAP: Record<StatusBadgeVariant, BadgeConfig> = {
  taken: {
    icon: 'checkCircle',
    filledIcon: true,
    classes: 'bg-success-container text-on-success-container',
  },
  due: {
    icon: 'notificationsActive',
    classes: 'bg-primary text-on-primary',
  },
  upcoming: {
    icon: 'schedule',
    classes: 'bg-secondary-container text-on-secondary-container',
  },
  no_response: {
    icon: 'hourglass',
    classes: 'bg-warning-container text-on-warning-container',
  },
  snoozed: {
    icon: 'snooze',
    classes: 'bg-warning-container text-on-warning-container',
  },
  active: {
    icon: 'checkCircleOutline',
    classes: 'bg-primary-container text-on-primary-container',
  },
  paused: {
    icon: 'pause',
    classes: 'bg-surface-container text-on-surface-variant',
  },
  demo: {
    icon: 'science',
    classes: 'bg-secondary-container text-on-secondary-container',
  },
};

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  labelOverride?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Paired color + icon + explicit text status badge matching Calm Care design tokens.
 */
export function StatusBadge({
  variant,
  labelOverride,
  compact = false,
  className = '',
}: StatusBadgeProps) {
  const { t } = useTranslation();
  const cfg = BADGE_MAP[variant];
  const textTokenClass = compact ? 'text-label-sm' : 'text-label-md';

  return (
    <span
      className={`inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full font-label ${textTokenClass} whitespace-normal text-left ${cfg.classes} ${className}`}
    >
      <Icon
        name={cfg.icon}
        filled={cfg.filledIcon}
        className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`}
      />
      <span className="min-w-0 [overflow-wrap:anywhere]">{labelOverride ?? getStatusLabel(t, variant)}</span>
    </span>
  );
}
