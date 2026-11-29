import type { ReactNode } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTranslation } from '../../i18n/useTranslation';
import { ROUTES, type ScreenLayoutMode } from '../../routes/screens';
import { ButtonLink } from '../Button';
import { OfflineSupportBanner } from '../OfflineSupportBanner';
import { StorageStatusBanner } from '../StorageStatusBanner';
import { AppFooter } from './AppFooter';
import { AppHeader } from './AppHeader';
import { BottomNavigation } from './BottomNavigation';
import { FlowHeader, type FlowHeaderProps } from './FlowHeader';
import { SideNavigation } from './SideNavigation';

export interface AppLayoutProps {
  mode: ScreenLayoutMode;
  flowHeader?: FlowHeaderProps;
  children: ReactNode;
}

/**
 * Shared responsive layout shell implementing both Stitch layout modes:
 * - 'app': Desktop compact side rail + sticky header + mobile bottom nav + prominent Add reminder action.
 * - 'flow': Focused single-column task/onboarding container (max-w-xl) centered across viewports.
 */
export function AppLayout({ mode, flowHeader, children }: AppLayoutProps) {
  const { setDraftReminder } = useAppState();
  const { t } = useTranslation();

  const skipLink = (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-md focus:left-md focus:z-50 focus:inline-flex focus:items-center focus:min-h-[44px] focus:px-lg focus:py-sm focus:rounded-md focus:bg-primary focus:text-on-primary focus:font-label focus:text-label-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 focus:ring-offset-surface"
    >
      {t.common.skipToContent}
    </a>
  );

  if (mode === 'app') {
    return (
      <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
        {skipLink}
        <SideNavigation />

        <div className="flex-1 flex flex-col min-w-0 pb-40 sm:pb-24 lg:pb-2xl">
          <AppHeader />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 px-[clamp(1rem,3vw,2rem)] py-xl max-w-4xl mx-auto w-full flex flex-col gap-xl focus:outline-none"
          >
            <OfflineSupportBanner />
            <StorageStatusBanner />
            {children}
          </main>

          <div className="px-[clamp(1rem,3vw,2rem)] max-w-4xl mx-auto w-full">
            <AppFooter compact />
          </div>
        </div>

        {/* Prominent Add reminder action docked cleanly above mobile bottom navigation */}
        <div className="sm:hidden fixed bottom-[calc(76px+env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-20">
          <ButtonLink
            to={ROUTES.addMethod}
            state={{ freshAdd: true }}
            onClick={() => setDraftReminder(null)}
            variant="primary"
            size="md"
            pill
            leadingIcon="mic"
            className="shadow-md px-lg"
          >
            {t.common.addReminder}
          </ButtonLink>
        </div>

        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {skipLink}
      <div className="min-h-screen flex flex-col justify-between px-[clamp(1rem,4vw,2rem)] py-xl max-w-xl mx-auto">
        {flowHeader ? <FlowHeader {...flowHeader} /> : <FlowHeader />}

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col gap-xl my-lg focus:outline-none"
        >
          <OfflineSupportBanner />
          <StorageStatusBanner />
          {children}
        </main>

        <AppFooter compact />
      </div>
    </div>
  );
}
