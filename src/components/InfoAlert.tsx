import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type AlertTone = 'info' | 'warning' | 'safety' | 'neutral';

const TONE_CLASSES: Record<AlertTone, string> = {
  info: 'bg-secondary-container text-on-secondary-container border-secondary/20',
  warning: 'bg-warning-container/60 text-on-surface border-outline-variant',
  safety: 'bg-primary-container/50 text-on-primary-container border-primary/25',
  neutral: 'bg-surface-container-low text-on-surface-variant border-outline-variant',
};

const TONE_ICON_COLOR: Record<AlertTone, string> = {
  info: 'text-on-secondary-container',
  warning: 'text-on-warning-container',
  safety: 'text-primary',
  neutral: 'text-primary',
};

export interface InfoAlertProps {
  tone?: AlertTone;
  icon?: IconName;
  title?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Reassurance / demo / safety notice box modeled on Stitch alert-info and safety callouts.
 */
export function InfoAlert({
  tone = 'info',
  icon = 'info',
  title,
  children,
  className = '',
}: InfoAlertProps) {
  return (
    <div
      role={tone === 'info' ? 'note' : undefined}
      className={`flex items-start gap-sm sm:gap-md min-w-0 p-md sm:p-lg rounded-lg border ${TONE_CLASSES[tone]} ${className}`}
    >
      <Icon name={icon} className={`w-5 h-5 mt-0.5 shrink-0 ${TONE_ICON_COLOR[tone]}`} />
      <div className="flex-1 flex flex-col gap-xs min-w-0">
        {title ? <span className="font-label text-label-md [overflow-wrap:anywhere]">{title}</span> : null}
        <div className="font-body text-body-sm min-w-0 [overflow-wrap:anywhere]">{children}</div>
      </div>
    </div>
  );
}
