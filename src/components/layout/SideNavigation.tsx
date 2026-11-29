import { Link, useLocation } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTranslation } from '../../i18n/useTranslation';
import type { Messages } from '../../i18n/translations';
import { isRouteActive, PRIMARY_NAV_ITEMS, ROUTES, type ScreenId } from '../../routes/screens';
import { ButtonLink } from '../Button';
import { Icon } from '../Icon';
import { DemoDataLabel } from './DemoDataLabel';

function getNavLabel(t: Messages, id: ScreenId, fallback: string): string {
  switch (id) {
    case 'today-dashboard':
      return t.nav.today;
    case 'reminders-list':
      return t.nav.reminders;
    case 'family-caregiver-view':
      return t.nav.family;
    case 'settings-privacy':
      return t.nav.settings;
    default:
      return fallback;
  }
}

/**
 * Compact desktop side navigation rail (240px at lg, 256px at xl) matching Stitch Calm Care.
 */
export function SideNavigation() {
  const location = useLocation();
  const { setDraftReminder } = useAppState();
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t.nav.sideBarAria}
      className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh] lg:overflow-y-auto bg-surface-container-lowest border-r border-outline-variant p-xl gap-xl justify-between"
    >
      <div className="flex flex-col gap-xl min-w-0">
        <Link
          to={ROUTES.today}
          className="flex items-center gap-md min-h-[44px] min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
        >
          <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-whisper shrink-0">
            <Icon name="voice" className="w-[22px] h-[22px]" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg text-on-surface [overflow-wrap:anywhere]">
              {t.common.brandName}
            </span>
            <span className="font-mono text-label-sm text-outline tracking-wide [overflow-wrap:anywhere]">
              {t.common.taglineSide}
            </span>
          </div>
        </Link>

        <ButtonLink
          to={ROUTES.addMethod}
          state={{ freshAdd: true }}
          onClick={() => setDraftReminder(null)}
          variant="primary"
          size="md"
          fullWidth
          leadingIcon="mic"
        >
          {t.common.addReminder}
        </ButtonLink>

        <nav aria-label={t.nav.primaryAria} className="flex flex-col gap-xs">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isRouteActive(location.pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-md min-h-[48px] px-lg py-sm rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                <Icon name={item.icon} filled={active} className="w-[22px] h-[22px] shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{getNavLabel(t, item.id, item.label)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-md border-t border-outline-variant/60">
          <Link
            to={ROUTES.welcome}
            className="flex items-center justify-between gap-sm min-h-[44px] px-md py-xs rounded-md text-on-surface-variant hover:bg-surface-container-low font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">{t.common.onboardingFlow}</span>
            <Icon name="chevronRight" className="w-4 h-4 shrink-0" />
          </Link>
        </div>
      </div>

      <DemoDataLabel variant="card" />
    </aside>
  );
}
