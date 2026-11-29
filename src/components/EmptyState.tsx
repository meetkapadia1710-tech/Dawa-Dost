import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description: string;
  ariaLabel?: string;
  headingLevel?: 'h1' | 'h2';
  actions?: ReactNode;
  className?: string;
}

/**
 * Reusable calm empty-state card used when a screen has no saved demo profile,
 * no scheduled reminders, or all reminders paused.
 */
export function EmptyState({
  icon = 'notificationsNone',
  title,
  description,
  ariaLabel,
  headingLevel = 'h2',
  actions,
  className = '',
}: EmptyStateProps) {
  const HeadingTag = headingLevel;

  return (
    <section
      aria-label={ariaLabel}
      className={`w-full min-w-0 bg-surface-container-lowest border border-outline-variant rounded-xl sm:rounded-lg p-lg sm:p-2xl flex flex-col items-center text-center gap-lg shadow-whisper ${className}`}
    >
      <div className="w-16 h-16 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0">
        <Icon name={icon} className="w-8 h-8" />
      </div>

      <div className="flex flex-col gap-xs max-w-md min-w-0">
        <HeadingTag className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]">
          {title}
        </HeadingTag>
        <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
          {description}
        </p>
      </div>

      {actions ? (
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-sm w-full sm:w-auto">
          {actions}
        </div>
      ) : null}
    </section>
  );
}
