import { Link, useLocation } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../i18n/useTranslation';
import { findDueOccurrencesForDate } from '../lib/dueMonitor';
import { ROUTES } from '../routes/screens';
import { Button } from './Button';
import { Icon } from './Icon';

const SECONDARY_APP_ROUTES = new Set<string>([
  ROUTES.reminders,
  ROUTES.history,
  ROUTES.family,
  ROUTES.settings,
]);

/**
 * Compact status strip surfaced across app and flow shells when offline,
 * when a newly cached static shell update is waiting for confirmation,
 * or when today has due occurrences while the user is browsing non-Today tabs.
 */
export function OfflineSupportBanner() {
  const { state, currentNow } = useAppState();
  const { isOnline, swUpdateAvailable, applyServiceWorkerUpdate } = usePwa();
  const { t } = useTranslation();
  const location = useLocation();

  const dueTodayCount = SECONDARY_APP_ROUTES.has(location.pathname)
    ? findDueOccurrencesForDate(state.reminders, state.occurrences, currentNow)
        .length
    : 0;

  if (isOnline && !swUpdateAvailable && dueTodayCount === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-xs w-full">
      {dueTodayCount > 0 ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="due-nav-banner"
          className="flex flex-wrap items-center justify-between gap-sm rounded-lg border border-primary/30 bg-primary-container/35 px-md py-sm text-on-surface"
        >
          <div className="flex items-center gap-sm min-w-0 flex-1">
            <Icon
              name="notificationsActive"
              className="w-5 h-5 text-primary shrink-0"
            />
            <span className="font-body text-body-sm font-medium text-on-surface min-w-0 [overflow-wrap:anywhere]">
              {t.today.dueAlertBanner(dueTodayCount)}
            </span>
          </div>
          <Link
            to={ROUTES.today}
            className="inline-flex items-center min-h-[44px] max-w-full font-label text-label-md text-primary hover:underline rounded-sm [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            {t.today.dueAlertChooseLink}
          </Link>
        </div>
      ) : null}

      {!isOnline ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="offline-status-banner"
          className="flex items-start gap-sm min-w-0 rounded-lg border border-outline-variant bg-surface-container-low px-md py-sm text-on-surface"
        >
          <Icon
            name="wifiOff"
            className="w-5 h-5 mt-0.5 text-secondary shrink-0"
          />
          <p className="font-body text-body-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
            <span className="font-medium text-on-surface">
              {t.pwa.offlineBannerTitle}
              {' — '}
            </span>
            {t.pwa.offlineBannerBody}
          </p>
        </div>
      ) : null}

      {swUpdateAvailable ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="sw-update-banner"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm min-w-0 rounded-lg border border-primary/25 bg-primary-container/40 px-md py-sm text-on-surface"
        >
          <div className="flex items-start gap-sm min-w-0 flex-1">
            <Icon name="refresh" className="w-5 h-5 mt-0.5 text-primary shrink-0" />
            <p className="font-body text-body-sm text-on-surface min-w-0 [overflow-wrap:anywhere]">
              <span className="font-medium">
                {t.pwa.updateReadyTitle}
                {' — '}
              </span>
              {t.pwa.updateReadyBody}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leadingIcon="refresh"
            onClick={applyServiceWorkerUpdate}
            className="self-start sm:self-center shrink-0"
          >
            {t.pwa.reloadToUpdateBtn}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
