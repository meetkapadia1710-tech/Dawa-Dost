import { Icon, type IconName } from './Icon';

export type ActionFeedbackVariant = 'success' | 'warning' | 'error' | 'neutral';

const VARIANT_CLASSES: Record<ActionFeedbackVariant, string> = {
  success:
    'bg-success-container text-on-success-container border-success/25',
  warning:
    'bg-warning-container/70 text-on-warning-container border-outline-variant',
  error:
    'bg-destructive-container text-on-destructive-container border-destructive/25',
  neutral:
    'bg-surface-container-low text-on-surface border-outline-variant',
};

const DEFAULT_ICONS: Record<ActionFeedbackVariant, IconName> = {
  success: 'checkCircle',
  warning: 'info',
  error: 'info',
  neutral: 'info',
};

export interface ActionFeedbackBannerProps {
  message: string;
  variant?: ActionFeedbackVariant;
  icon?: IconName;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

/**
 * Reusable inline feedback banner for short confirmations (pause, resume, remove, save)
 * and form validation summaries. Keeps an accessible live region mounted cleanly even
 * when visually empty, without relying on transient toasts.
 */
export function ActionFeedbackBanner({
  message,
  variant = 'success',
  icon,
  onDismiss,
  dismissLabel = 'Dismiss',
  className = '',
}: ActionFeedbackBannerProps) {
  const trimmed = message.trim();

  if (!trimmed) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    );
  }

  const resolvedIcon = icon ?? DEFAULT_ICONS[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`w-full min-w-0 rounded-lg border px-md sm:px-lg py-sm sm:py-md flex items-center justify-between gap-sm shadow-whisper ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <div className="flex items-start gap-sm min-w-0 flex-1">
        <Icon
          name={resolvedIcon}
          filled={resolvedIcon === 'checkCircle'}
          className="w-5 h-5 mt-0.5 shrink-0"
        />
        <span className="font-body text-body-md font-medium min-w-0 [overflow-wrap:anywhere]">
          {trimmed}
        </span>
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-sm rounded-md hover:bg-scrim/10 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shrink-0"
        >
          <Icon name="close" className="w-[18px] h-[18px]" />
        </button>
      ) : null}
    </div>
  );
}
