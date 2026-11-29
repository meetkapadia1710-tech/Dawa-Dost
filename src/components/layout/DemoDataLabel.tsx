import { useTranslation } from '../../i18n/useTranslation';
import { StatusBadge } from '../StatusBadge';

export interface DemoDataLabelProps {
  variant?: 'badge' | 'inline' | 'card';
  className?: string;
}

/**
 * Reusable demo-data indicator clarifying that displayed entries are fictional
 * and stored locally in the browser only.
 */
export function DemoDataLabel({ variant = 'badge', className = '' }: DemoDataLabelProps) {
  const { t } = useTranslation();

  if (variant === 'badge') {
    return <StatusBadge variant="demo" compact className={className} />;
  }

  if (variant === 'inline') {
    return (
      <div className={`flex flex-wrap items-center gap-sm min-w-0 ${className}`}>
        <StatusBadge variant="demo" compact />
        <span className="font-mono text-label-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
          {t.common.demoDataBanner}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`p-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-xs min-w-0 ${className}`}
    >
      <StatusBadge variant="demo" compact className="self-start" />
      <span className="font-mono text-label-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
        {t.common.demoDataBanner}
      </span>
    </div>
  );
}
