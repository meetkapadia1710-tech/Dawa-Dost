import { useRef, useState, type KeyboardEvent } from 'react';
import { ButtonLink } from '../components/Button';
import { Icon } from '../components/Icon';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { getMessages } from '../i18n/translations';
import { useTranslation } from '../i18n/useTranslation';
import { ROUTES } from '../routes/screens';
import type { AppLanguage } from '../types/reminder';

/**
 * Screen 1 — Welcome and language selection.
 * Introduces Dawa Dost cleanly without account creation or login,
 * persists English / Hindi choice locally via AppStateContext,
 * and continues to the Caregiver setup screen.
 */
export function WelcomeLanguagePage() {
  const { setLanguage } = useAppState();
  const { t, language } = useTranslation();
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const enButtonRef = useRef<HTMLButtonElement | null>(null);
  const hiButtonRef = useRef<HTMLButtonElement | null>(null);

  const isEnglish = language === 'en';
  const isHindi = language === 'hi';

  const handleSelectLanguage = (nextLang: AppLanguage, moveFocus = false) => {
    setLanguage(nextLang);
    const nextMessages = getMessages(nextLang);
    setStatusAnnouncement(nextMessages.welcome.languageSelectedAnnouncement);
    if (moveFocus) {
      window.requestAnimationFrame(() => {
        (nextLang === 'en' ? enButtonRef.current : hiButtonRef.current)?.focus();
      });
    }
  };

  const handleRadioKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentLang: AppLanguage,
  ) => {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowLeft'
    ) {
      event.preventDefault();
      const targetLang: AppLanguage = currentLang === 'en' ? 'hi' : 'en';
      handleSelectLanguage(targetLang, true);
    }
  };

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        brandHeader: true,
        stepBadgeText: t.common.stepBadge(1, 2),
      }}
    >
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </p>

      <div className="flex-1 flex flex-col justify-center gap-xl sm:gap-2xl my-sm [@media(max-height:500px)]:gap-lg">
        <section className="flex flex-col gap-md min-w-0">
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance [overflow-wrap:anywhere]">
            {t.welcome.headline}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose [overflow-wrap:anywhere]">
            {t.welcome.subtitle}
          </p>
        </section>

        <section
          aria-labelledby="welcome-lang-heading"
          className="flex flex-col gap-md min-w-0"
        >
          <h2
            id="welcome-lang-heading"
            className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
          >
            {t.welcome.chooseLangHeading}
          </h2>

          <div
            role="radiogroup"
            aria-labelledby="welcome-lang-heading"
            className="grid grid-cols-1 gap-md"
          >
            {/* English Card */}
            <button
              ref={enButtonRef}
              type="button"
              role="radio"
              aria-checked={isEnglish}
              onClick={() => handleSelectLanguage('en')}
              onKeyDown={(event) => handleRadioKeyDown(event, 'en')}
              className={`w-full text-left bg-surface-container-lowest rounded-lg p-lg sm:p-xl flex items-center justify-between gap-md min-h-[76px] border-2 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                isEnglish
                  ? 'border-primary shadow-whisper'
                  : 'border-outline-variant hover:border-primary'
              }`}
            >
              <div className="flex flex-col gap-xs min-w-0 flex-1">
                <span className="font-title text-title-lg text-on-surface [overflow-wrap:anywhere]">
                  {t.welcome.englishTitle}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                  {t.welcome.englishDesc}
                </span>
              </div>

              {isEnglish ? (
                <Icon
                  name="checkCircle"
                  filled
                  className="w-6 h-6 text-primary shrink-0"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full border-2 border-outline-variant shrink-0"
                />
              )}
            </button>

            {/* Hindi Card with Voice Example */}
            <button
              ref={hiButtonRef}
              type="button"
              role="radio"
              aria-checked={isHindi}
              onClick={() => handleSelectLanguage('hi')}
              onKeyDown={(event) => handleRadioKeyDown(event, 'hi')}
              className={`w-full text-left bg-surface-container-lowest rounded-lg p-lg sm:p-xl flex flex-col gap-md min-h-[76px] border-2 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                isHindi
                  ? 'border-primary shadow-whisper'
                  : 'border-outline-variant hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-md w-full min-w-0">
                <div className="flex flex-col gap-xs min-w-0 flex-1">
                  <span className="font-title text-title-lg text-on-surface font-devanagari [overflow-wrap:anywhere]">
                    {t.welcome.hindiTitle}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                    {t.welcome.hindiDesc}
                  </span>
                </div>

                {isHindi ? (
                  <Icon
                    name="checkCircle"
                    filled
                    className="w-6 h-6 text-primary shrink-0"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-full border-2 border-outline-variant shrink-0"
                  />
                )}
              </div>

              <div className="w-full min-w-0 bg-primary-container/60 rounded-md px-md sm:px-lg py-md flex items-start gap-sm border border-primary/15">
                <Icon
                  name="volumeUp"
                  className="w-[18px] h-[18px] text-primary mt-0.5 shrink-0"
                />
                <div className="flex flex-col gap-xs min-w-0 flex-1">
                  <span className="font-label text-label-sm text-on-primary-container [overflow-wrap:anywhere]">
                    {t.welcome.hindiExampleLabel}
                  </span>
                  <span className="font-body text-body-sm text-on-primary-container font-devanagari [overflow-wrap:anywhere]">
                    {t.welcome.hindiExampleQuote}
                  </span>
                </div>
              </div>
            </button>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant flex items-start gap-xs min-w-0">
            <Icon name="translate" className="w-4 h-4 text-outline mt-0.5 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {t.welcome.switchLaterNote}
            </span>
          </p>
        </section>

        <div className="pt-xs">
          <ButtonLink
            to={ROUTES.caregiverSetup}
            variant="primary"
            size="lg"
            fullWidth
            trailingIcon="arrowForward"
          >
            {t.welcome.continueBtn}
          </ButtonLink>
        </div>
      </div>
    </AppLayout>
  );
}
