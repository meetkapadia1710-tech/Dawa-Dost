import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { Button } from './Button';
import { Icon } from './Icon';
import { InfoAlert } from './InfoAlert';

export interface HideDetailsControlProps {
  className?: string;
}

/**
 * Accessible toggle button to mask or reveal medicine names and dose text on screen
 * for shared-device viewing. Display preference only—does not modify saved records or security.
 */
export function HideDetailsControl({ className = '' }: HideDetailsControlProps) {
  const { state, toggleHideDetails } = useAppState();
  const { t } = useTranslation();
  const isHidden = state.preferences.hideDetails;

  return (
    <button
      type="button"
      onClick={toggleHideDetails}
      aria-pressed={isHidden}
      aria-label={
        isHidden ? t.hideDetails.showAriaLabel : t.hideDetails.hideAriaLabel
      }
      className={`inline-flex items-center gap-xs min-h-[44px] max-w-full text-left px-md py-xs rounded-full border font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
        isHidden
          ? 'bg-secondary-container border-secondary/40 text-on-secondary-container hover:opacity-95'
          : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'
      } ${className}`}
    >
      <Icon
        name={isHidden ? 'visibility' : 'visibilityOff'}
        className="w-4 h-4 shrink-0"
      />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {isHidden ? t.hideDetails.showDetailsBtn : t.hideDetails.hideDetailsBtn}
      </span>
    </button>
  );
}

/**
 * Visible calm reminder when details are masked, clarifying that Hide details
 * is only a visual display toggle and offering a one-tap Show details reveal button.
 */
export function HideDetailsNotice() {
  const { state, setHideDetails } = useAppState();
  const { t } = useTranslation();

  if (!state.preferences.hideDetails) {
    return null;
  }

  return (
    <InfoAlert
      tone="neutral"
      icon="visibilityOff"
      title={t.hideDetails.noticeTitle}
    >
      <div className="flex flex-col gap-sm min-w-0">
        <p className="min-w-0 [overflow-wrap:anywhere]">{t.hideDetails.noticeBody}</p>
        <div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leadingIcon="visibility"
            onClick={() => setHideDetails(false)}
          >
            {t.hideDetails.showDetailsBtn}
          </Button>
        </div>
      </div>
    </InfoAlert>
  );
}
