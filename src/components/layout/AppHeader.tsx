import { Link, useLocation } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTranslation } from '../../i18n/useTranslation';
import { ROUTES } from '../../routes/screens';
import { ButtonLink } from '../Button';
import { Icon } from '../Icon';
import { DemoDataLabel } from './DemoDataLabel';

/**
 * Shared sticky top header displaying the Dawa Dost name, selected demo family member,
 * visible "Demo data" label, EN / हिं language control, and tablet Add reminder CTA.
 */
export function AppHeader() {
  const location = useLocation();
  const { state, toggleLanguage, setDraftReminder } = useAppState();
  const { t, isHindi } = useTranslation();
  const langLabel = isHindi ? 'हिं / EN' : 'EN / हिं';

  return (
    <header className="sticky top-0 [@media(max-height:500px)]:static lg:[@media(max-height:500px)]:sticky z-20 bg-surface border-b border-outline-variant pt-[env(safe-area-inset-top)]">
      <div className="pl-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-left))] pr-[max(clamp(1rem,3vw,2rem),env(safe-area-inset-right))] py-xs sm:py-md">
        <div className="max-w-5xl mx-auto grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:flex-wrap items-center justify-between gap-x-sm gap-y-xs min-w-0">
          <Link
            to={ROUTES.today}
            className="flex items-center gap-xs sm:gap-sm lg:hidden min-h-[44px] min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-whisper shrink-0">
              <Icon name="voice" className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            </div>
            <span className="font-headline text-title-md text-on-surface [overflow-wrap:anywhere]">
              {t.common.brandName}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-xs shrink-0">
            <span className="font-label text-label-md text-on-surface-variant">
              {t.common.helpingLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-xs sm:gap-sm sm:order-last shrink-0 max-w-full">
            <ButtonLink
              to={ROUTES.addMethod}
              state={{ freshAdd: true }}
              onClick={() => setDraftReminder(null)}
              variant="primary"
              size="sm"
              leadingIcon="mic"
              className="hidden sm:inline-flex lg:hidden min-h-[44px] px-lg"
            >
              {t.common.addReminder}
            </ButtonLink>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-pressed={isHindi}
              aria-label={`${langLabel} — ${t.nav.switchLangAria}`}
              className="inline-flex items-center gap-xs min-h-[44px] px-sm sm:px-md py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md whitespace-nowrap shrink-0 hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Icon name="translate" className="w-4 h-4 text-secondary shrink-0" />
              <span>{langLabel}</span>
            </button>
          </div>

          <div className="col-span-2 sm:col-auto sm:flex-1 flex flex-wrap items-center gap-xs sm:gap-sm min-w-0 max-w-full">
            <Link
              to={ROUTES.caregiverSetup}
              state={{ returnTo: location.pathname }}
              title={t.nav.changeMemberTitle}
              aria-label={`${
                state.preferences.memberDisplayName.trim() || t.common.setProfile
              } — ${t.nav.changeMemberTitle}`}
              className="inline-flex items-center gap-xs min-h-[44px] max-w-full min-w-0 px-sm sm:px-md py-xs rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-sm sm:text-label-md hover:border-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Icon name="person" className="w-4 h-4 text-primary shrink-0" />
              <span className="min-w-0 sm:max-w-[20rem] [overflow-wrap:anywhere] leading-snug text-left">
                {state.preferences.memberDisplayName.trim() || t.common.setProfile}
              </span>
            </Link>

            <DemoDataLabel variant="badge" className="hidden sm:inline-flex" />
          </div>
        </div>
      </div>

      {/* Above-the-fold mobile demo indicator strip */}
      <div className="sm:hidden border-t border-outline-variant/60 bg-surface-container-low/70 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-1">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-xs min-w-0">
          <DemoDataLabel variant="badge" />
          <span className="font-mono text-label-sm text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
            {t.common.demoStorageShort}
          </span>
        </div>
      </div>
    </header>
  );
}
