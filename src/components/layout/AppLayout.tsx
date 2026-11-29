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
      <div className="min-h-screen min-h-[100dvh] flex flex-col lg:flex-row bg-surface text-on-surface">
        {skipLink}
        <SideNavigation />

        <div className="flex-1 flex flex-col min-w-0 pb-[calc(11.5rem+env(safe-area-inset-bottom))] sm:pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-2xl [@media(max-height:500px)]:pb-[calc(8.5rem+env(safe-area-inset-bottom))] sm:[@media(max-height:500px)]:pb-[calc(5.25rem+env(safe-area-inset-bottom))]">
          <AppHeader />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 pl-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-left))] pr-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-right))] py-lg sm:py-xl max-w-5xl mx-auto w-full min-w-0 flex flex-col gap-lg sm:gap-xl focus:outline-none"
          >
            <OfflineSupportBanner />
            <StorageStatusBanner />
            {children}
          </main>

          <div className="pl-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-left))] pr-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-right))] max-w-5xl mx-auto w-full min-w-0">
            <AppFooter compact />
          </div>
        </div>

        {/* Prominent Add reminder action docked cleanly above mobile bottom navigation */}
        <div className="sm:hidden fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] [@media(max-height:500px)]:bottom-[calc(3.75rem+env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-20 max-w-[calc(100vw-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))]">
          <ButtonLink
            to={ROUTES.addMethod}
            state={{ freshAdd: true }}
            onClick={() => setDraftReminder(null)}
            variant="primary"
            size="md"
            pill
            leadingIcon="mic"
            className="shadow-md px-lg [@media(max-height:500px)]:min-h-[44px] [@media(max-height:500px)]:py-xs"
          >
            {t.common.addReminder}
          </ButtonLink>
        </div>

        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface text-on-surface">
      {skipLink}
      <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between pl-[max(clamp(1rem,4vw,2rem),env(safe-area-inset-left))] pr-[max(clamp(1rem,4vw,2rem),env(safe-area-inset-right))] pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-xl [@media(max-height:500px)]:py-md max-w-[38rem] mx-auto w-full min-w-0">
        {flowHeader ? <FlowHeader {...flowHeader} /> : <FlowHeader />}

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col gap-lg sm:gap-xl my-md sm:my-lg min-w-0 focus:outline-none"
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
