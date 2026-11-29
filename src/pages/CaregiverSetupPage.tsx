import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { InfoAlert } from '../components/InfoAlert';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import { ROUTES } from '../routes/screens';

interface CaregiverSetupLocationState {
  returnTo?: string;
}

/**
 * Screen 2 — Caregiver setup.
 * Captures an optional family member display name or nickname (with quick suggestions),
 * explains browser-only storage on this device, and saves locally before navigating to Today.
 */
export function CaregiverSetupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    state,
    caregiverNameDraft,
    setCaregiverNameDraft,
    setMemberDisplayName,
    loadDemoScenario,
  } = useAppState();
  const { t } = useTranslation();

  const navState =
    (location.state as CaregiverSetupLocationState | null) ?? null;
  const returnTo =
    navState?.returnTo && navState.returnTo !== ROUTES.caregiverSetup
      ? navState.returnTo
      : undefined;

  const [displayName, setDisplayName] = useState(
    () => caregiverNameDraft ?? state.preferences.memberDisplayName,
  );
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const handleSelectChip = (suggestion: string) => {
    setDisplayName(suggestion);
    setCaregiverNameDraft(suggestion);
    setStatusAnnouncement(t.caregiverSetup.chipSelectedAnnouncement(suggestion));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = displayName.trim();
    setCaregiverNameDraft(null);
    setMemberDisplayName(cleaned || t.caregiverSetup.neutralFallbackName);
    navigate(returnTo ?? ROUTES.today, { replace: true });
  };

  const handleSkip = () => {
    const existingSaved = state.preferences.memberDisplayName.trim();
    setCaregiverNameDraft(null);
    setMemberDisplayName(existingSaved || t.caregiverSetup.neutralFallbackName);
    navigate(returnTo ?? ROUTES.today, { replace: true });
  };

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: returnTo ?? ROUTES.welcome,
        backLabel: t.common.back,
        backAriaLabel: t.caregiverSetup.backAria,
        stepBadgeText: returnTo ? undefined : t.common.stepBadge(2, 2),
      }}
    >
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </p>

      <div className="flex-1 flex flex-col justify-center gap-xl sm:gap-2xl my-sm [@media(max-height:500px)]:gap-lg">
        <section className="flex flex-col gap-md min-w-0">
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface text-balance [overflow-wrap:anywhere]">
            {t.caregiverSetup.heading}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose [overflow-wrap:anywhere]">
            {t.caregiverSetup.subtitle}
          </p>
        </section>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-lg sm:gap-xl min-w-0">
          <div className="flex flex-col gap-lg min-w-0">
            <FormField
              id="caregiver-member-name"
              name="memberDisplayName"
              label={t.caregiverSetup.nameLabel}
              placeholder={t.caregiverSetup.namePlaceholder}
              hint={t.caregiverSetup.nameHint}
              value={displayName}
              onChange={(event) => {
                const nextValue = event.target.value;
                setDisplayName(nextValue);
                setCaregiverNameDraft(nextValue);
              }}
              autoComplete="off"
              autoCorrect="off"
            />

            <div
              role="group"
              aria-label={t.caregiverSetup.suggestionsAria}
              className="flex flex-wrap items-center gap-xs sm:gap-sm min-w-0"
            >
              <span className="font-label text-label-sm text-outline w-full sm:w-auto">
                {t.caregiverSetup.quickFillLabel}
              </span>
              {t.caregiverSetup.suggestions.map((suggestion) => {
                const isSelected = displayName.trim() === suggestion;
                return (
                  <button
                    key={suggestion}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectChip(suggestion)}
                    className={`min-h-[44px] max-w-full px-md sm:px-lg py-xs rounded-full border font-label text-label-md [overflow-wrap:anywhere] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                      isSelected
                        ? 'bg-primary-container text-on-primary-container border-primary'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:bg-primary-container/50 hover:border-primary/40'
                    }`}
                  >
                    {suggestion}
                  </button>
                );
              })}
            </div>

            <InfoAlert
              tone="info"
              icon="devices"
              title={t.caregiverSetup.storageNoteTitle}
            >
              {t.caregiverSetup.storageNoteBody}
            </InfoAlert>
          </div>

          <div className="flex flex-col gap-sm pt-xs">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              trailingIcon="arrowForward"
            >
              {t.caregiverSetup.continueBtn}
            </Button>

            <Button
              type="button"
              variant="tertiary"
              size="md"
              fullWidth
              onClick={handleSkip}
            >
              {t.caregiverSetup.skipBtn}
            </Button>

            {state.reminders.length === 0 ? (
              <Button
                type="button"
                variant="subtle"
                size="md"
                fullWidth
                leadingIcon="science"
                onClick={() => {
                  setCaregiverNameDraft(null);
                  loadDemoScenario();
                  navigate(returnTo ?? ROUTES.today, { replace: true });
                }}
              >
                {t.common.loadDemoScenario}
              </Button>
            ) : null}
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
