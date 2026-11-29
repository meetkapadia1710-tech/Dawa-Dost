import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from '../../i18n/useTranslation';
import { isRouteActive, SCREENS } from '../../routes/screens';
import { Icon } from '../Icon';
import { DemoDataLabel } from './DemoDataLabel';
import { SafetyNote } from './SafetyNote';

/**
 * Shared footer composed of DemoDataLabel, SafetyNote, and a collapsible
 * route directory for inspecting all 13 screens during development.
 */
export function AppFooter({ compact = false }: { compact?: boolean }) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <footer
      aria-label={t.nav.footerAria}
      className={`w-full border-t border-outline-variant/80 pt-lg flex flex-col gap-md ${
        compact ? 'mt-xl' : 'mt-2xl'
      }`}
    >
      <div className="bg-surface-container-low border border-outline-variant rounded-lg p-md sm:p-lg flex flex-col gap-sm min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <DemoDataLabel variant="inline" />

          <button
            type="button"
            onClick={() => setDirectoryOpen((open) => !open)}
            aria-expanded={directoryOpen}
            className="inline-flex items-center gap-xs min-h-[44px] max-w-full px-md py-xs rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-primary hover:bg-primary-container/50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <Icon name="layers" className="w-4 h-4 shrink-0" />
            <span className="[overflow-wrap:anywhere] text-left">
              {directoryOpen ? t.common.allScreensHide : t.common.allScreensShow}
            </span>
          </button>
        </div>

        <SafetyNote variant="compact" />

        {directoryOpen ? (
          <nav
            aria-label={t.nav.allScreensAria}
            className="pt-sm border-t border-outline-variant/70 grid grid-cols-1 sm:grid-cols-2 gap-xs min-w-0"
          >
            {SCREENS.map((screen) => {
              const active = isRouteActive(location.pathname, screen.path);
              return (
                <Link
                  key={screen.id}
                  to={screen.path}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-wrap items-center justify-between gap-xs sm:gap-sm min-h-[44px] min-w-0 px-md py-xs rounded-md font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface border border-outline-variant/80 hover:border-primary'
                  }`}
                >
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {screen.number}. {screen.title}
                  </span>
                  <span
                    className={`font-mono text-label-sm shrink-0 ${
                      active ? 'text-on-primary' : 'text-outline'
                    }`}
                  >
                    {screen.path}
                  </span>
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
