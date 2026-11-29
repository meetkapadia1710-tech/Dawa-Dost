import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/useTranslation';
import { Icon } from '../Icon';

export interface FlowHeaderProps {
  backTo?: string;
  backLabel?: string;
  backAriaLabel?: string;
  backState?: unknown;
  onBackClick?: () => void;
  closeTo?: string;
  stepCurrent?: number;
  stepTotal?: number;
  stepBadgeText?: string;
  rightSlot?: ReactNode;
  brandHeader?: boolean;
}

/**
 * Header for focused onboarding and task-flow screens (1, 2, 4-10).
 */
export function FlowHeader({
  backTo,
  backLabel,
  backAriaLabel,
  backState,
  onBackClick,
  closeTo,
  stepCurrent,
  stepTotal,
  stepBadgeText,
  rightSlot,
  brandHeader = false,
}: FlowHeaderProps) {
  const { t } = useTranslation();
  const resolvedBackLabel = backLabel ?? t.common.back;

  if (brandHeader) {
    return (
      <header className="flex flex-wrap items-center justify-between gap-sm sm:gap-md pt-sm min-w-0">
        <div className="flex items-center gap-md min-w-0">
          <div className="w-11 h-11 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-whisper shrink-0">
            <Icon name="voice" className="w-6 h-6" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg text-on-surface [overflow-wrap:anywhere]">
              {t.common.brandName}
            </span>
            <span className="font-mono text-label-sm text-outline [overflow-wrap:anywhere]">
              {t.common.taglineFlow}
            </span>
          </div>
        </div>
        {stepBadgeText ? (
          <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant shrink-0">
            {stepBadgeText}
          </span>
        ) : null}
      </header>
    );
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-sm sm:gap-md pb-md sm:pb-lg min-w-0">
      <div className="min-w-0">
        {backTo ? (
          <Link
            to={backTo}
            state={backState}
            onClick={onBackClick}
            aria-label={backAriaLabel}
            className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-sm sm:px-md py-sm rounded-md text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Icon name="arrowBack" className="w-5 h-5 shrink-0" />
            <span className="[overflow-wrap:anywhere]">{resolvedBackLabel}</span>
          </Link>
        ) : (
          <span className="font-mono text-label-sm text-outline tracking-wider [overflow-wrap:anywhere]">
            {t.common.brandName.toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-xs sm:gap-sm min-w-0 ml-auto max-w-full">
        {stepBadgeText ? (
          <span className="inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">
            {stepBadgeText}
          </span>
        ) : null}

        {stepCurrent && stepTotal ? (
          <div className="flex flex-wrap items-center gap-xs sm:gap-sm min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
              {t.common.stepOf(stepCurrent, stepTotal)}
            </span>
            <div className="flex items-center gap-xs shrink-0" aria-hidden="true">
              {Array.from({ length: stepTotal }, (_, idx) => {
                const stepNum = idx + 1;
                const isCurrent = stepNum === stepCurrent;
                const isDone = stepNum < stepCurrent;
                return (
                  <span
                    key={stepNum}
                    className={`h-2 rounded-full transition-colors ${
                      isCurrent
                        ? 'w-6 bg-primary'
                        : isDone
                          ? 'w-3 bg-primary'
                          : 'w-3 bg-outline-variant'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        ) : null}

        {rightSlot}

        {closeTo ? (
          <Link
            to={closeTo}
            aria-label={t.common.closeAndReturn}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors duration-state-change shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Icon name="close" className="w-5 h-5" />
          </Link>
        ) : null}
      </div>
    </header>
  );
}
