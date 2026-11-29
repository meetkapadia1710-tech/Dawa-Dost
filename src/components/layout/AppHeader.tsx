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
    <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant">
      <div className="px-[clamp(1rem,3vw,2rem)] py-md">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-sm">
          <Link
            to={ROUTES.today}
            className="flex items-center gap-sm lg:hidden min-h-[44px] rounded-md shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <div className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-whisper">
              <Icon name="voice" className="w-5 h-5" />
            </div>
            <span className="font-headline text-title-md text-on-surface whitespace-nowrap">
              {t.common.brandName}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-xs shrink-0">
            <span className="font-label text-label-md text-on-surface-variant">
              {t.common.helpingLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-xs sm:gap-sm ml-auto lg:ml-0 lg:flex-1 min-w-0 lg:justify-between">
            <div className="flex items-center gap-sm min-w-0">
              <Link
                to={ROUTES.caregiverSetup}
                state={{ returnTo: location.pathname }}
                title={t.nav.changeMemberTitle}
                aria-label={`${
                  state.preferences.memberDisplayName.trim() || t.common.setProfile
                } — ${t.nav.changeMemberTitle}`}
                className="inline-flex items-center gap-xs min-h-[44px] px-sm sm:px-md py-xs rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <Icon name="person" className="w-4 h-4 text-primary" />
                <span className="truncate max-w-[104px] sm:max-w-none">
                  {state.preferences.memberDisplayName.trim() || t.common.setProfile}
                </span>
              </Link>

              <DemoDataLabel variant="badge" className="hidden sm:inline-flex" />
            </div>

            <div className="flex items-center gap-sm shrink-0">
              <ButtonLink
                to={ROUTES.addMethod}
                state={{ freshAdd: true }}
                onClick={() => setDraftReminder(null)}
                variant="primary"
                size="sm"
                leadingIcon="mic"
                className="hidden sm:inline-flex lg:hidden min-h-[44px] px-lg whitespace-nowrap"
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
                <Icon name="translate" className="w-4 h-4 text-secondary" />
                <span>{langLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Above-the-fold mobile demo indicator strip */}
      <div className="sm:hidden border-t border-outline-variant/60 bg-surface-container-low/70 px-lg py-xs">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-xs">
          <DemoDataLabel variant="badge" />
          <span className="font-mono text-label-sm text-on-surface-variant">
            {t.common.demoStorageShort}
          </span>
        </div>
      </div>
    </header>
  );
}
