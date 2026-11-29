import { useTranslation } from '../../i18n/useTranslation';
import { Icon } from '../Icon';

export interface SafetyNoteProps {
  variant?: 'banner' | 'compact';
  className?: string;
}

/**
 * Calm, readable reminder-tool disclaimer shown consistently in the shared shell.
 */
export function SafetyNote({ variant = 'banner', className = '' }: SafetyNoteProps) {
  const { t } = useTranslation();

  if (variant === 'compact') {
    return (
      <p
        role="note"
        className={`flex items-start gap-sm min-w-0 font-body text-body-sm text-on-primary-container bg-primary-container/50 border border-primary/20 rounded-md px-md py-sm ${className}`}
      >
        <Icon name="verified" className="w-4 h-4 text-primary mt-0.5 shrink-0" />
        <span className="min-w-0 [overflow-wrap:anywhere]">{t.common.safetyNotice}</span>
      </p>
    );
  }

  return (
    <aside
      aria-label={t.common.safetyNoteAria}
      className={`flex items-start gap-md min-w-0 p-md sm:p-lg rounded-lg bg-primary-container/50 border border-primary/25 text-on-primary-container ${className}`}
    >
      <Icon name="verified" className="w-5 h-5 text-primary mt-0.5 shrink-0" />
      <p className="font-body text-body-md text-on-primary-container min-w-0 [overflow-wrap:anywhere]">
        {t.common.safetyNotice}
      </p>
    </aside>
  );
}
