import { Link, useLocation } from 'react-router-dom';
import type { Messages } from '../../i18n/translations';
import { useTranslation } from '../../i18n/useTranslation';
import { isRouteActive, PRIMARY_NAV_ITEMS, type ScreenId } from '../../routes/screens';
import { Icon } from '../Icon';

function getBottomNavLabel(t: Messages, id: ScreenId, fallback: string): string {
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
 * Mobile fixed bottom navigation bar with large easy-to-tap 56px targets.
 */
export function BottomNavigation() {
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t.nav.bottomAria}
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest border-t border-outline-variant pl-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))] pt-xs pb-[max(0.25rem,env(safe-area-inset-bottom))] [@media(max-height:500px)]:py-0.5"
    >
      <div className="grid grid-cols-4 gap-xs max-w-2xl mx-auto">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const active = isRouteActive(location.pathname, item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`min-w-0 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-sm [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-xs min-h-[52px] sm:min-h-[48px] [@media(max-height:500px)]:min-h-[44px] px-1 sm:px-md py-xs [@media(max-height:500px)]:py-0.5 rounded-md font-label text-[0.75rem] sm:text-label-md leading-tight text-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-inset ${
                active
                  ? 'text-primary bg-primary-container/60'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <Icon
                name={item.icon}
                filled={active}
                className="w-[21px] h-[21px] [@media(max-height:500px)]:w-[18px] [@media(max-height:500px)]:h-[18px] shrink-0"
              />
              <span className="max-w-full min-w-0 break-words leading-tight">
                {getBottomNavLabel(t, item.id, item.label)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
