import { Link, useLocation } from 'react-router-dom';
import { Icon, type IconName } from '../components/Icon';
import { InfoAlert } from '../components/InfoAlert';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../i18n/useTranslation';
import { ROUTES } from '../routes/screens';
import type { DraftReminder, ReminderInputMethod } from '../types/reminder';

export function AddReminderMethodPage() {
  const location = useLocation();
  const { state, setSelectedInputMethod, setDraftReminder } = useAppState();
  const { isOnline } = usePwa();
  const { t } = useTranslation();

  const activeMethod = state.selectedInputMethod ?? 'voice';
  const returnState = location.state as {
    fromReview?: boolean;
    fromTyped?: boolean;
    fromVoice?: boolean;
    freshAdd?: boolean;
    draftReminder?: DraftReminder;
  } | null;
  const isReturningWithinFlow = Boolean(
    returnState?.fromReview || returnState?.fromTyped || returnState?.fromVoice,
  );
  const preservedDraft = returnState?.freshAdd
    ? null
    : isReturningWithinFlow
      ? (returnState?.draftReminder ?? state.draftReminder)
      : state.draftReminder;

  const inputMethodOptions: ReadonlyArray<{
    method: ReminderInputMethod;
    title: string;
    description: string;
    icon: IconName;
    to: string;
  }> = [
    {
      method: 'voice',
      title: t.addMethod.speakTitle,
      description: t.addMethod.speakDesc,
      icon: 'mic',
      to: `${ROUTES.addVoice}?mode=voice`,
    },
    {
      method: 'type',
      title: t.addMethod.typeTitle,
      description: t.addMethod.typeDesc,
      icon: 'keyboard',
      to: `${ROUTES.addType}?mode=type`,
    },
  ];

  const handleSelectMethod = (method: ReminderInputMethod) => {
    setSelectedInputMethod(method);
    if (!preservedDraft) {
      setDraftReminder(null);
    }
  };

  return (
    <AppLayout
      mode="flow"
      flowHeader={{
        backTo: ROUTES.today,
        backLabel: t.common.todayLabel,
        backAriaLabel: t.addMethod.backAria,
        onBackClick: () => setDraftReminder(null),
        stepCurrent: 1,
        stepTotal: 3,
      }}
    >
      <section className="flex flex-col gap-md min-w-0">
        <h1 className="font-headline text-headline-lg text-on-surface [overflow-wrap:anywhere]">
          {t.addMethod.heading}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
          {t.addMethod.subtitle}
        </p>
      </section>

      {!isOnline ? (
        <InfoAlert tone="info" icon="micOff">
          {t.pwa.addMethodOfflineNotice}
        </InfoAlert>
      ) : null}

      <section aria-label={t.addMethod.optionsAria} className="grid grid-cols-1 gap-md sm:gap-lg min-w-0">
        {inputMethodOptions.map((option) => {
          const isHighlighted = activeMethod === option.method;
          const wasPreviouslyChosen = state.selectedInputMethod === option.method;

          return (
            <Link
              key={option.method}
              to={option.to}
              state={{
                inputMethod: option.method,
                fromMethod: true,
                freshAdd: !preservedDraft,
                fromReview: Boolean(preservedDraft),
                fromTyped: Boolean(preservedDraft && preservedDraft.sourceMethod === 'type'),
                draftReminder: preservedDraft ?? undefined,
              }}
              onClick={() => handleSelectMethod(option.method)}
              className={`min-h-[84px] min-w-0 rounded-lg p-md sm:p-xl flex items-center gap-md sm:gap-lg shadow-whisper border-2 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                isHighlighted
                  ? 'bg-surface-container-lowest border-primary hover:bg-primary-container/30'
                  : 'bg-surface-container-lowest border-outline-variant hover:border-primary hover:bg-surface-container-low/50'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full shrink-0 ${
                  isHighlighted
                    ? 'bg-primary text-on-primary shadow-whisper'
                    : 'bg-surface-container-low text-primary'
                }`}
              >
                <Icon
                  name={option.icon}
                  className={option.method === 'voice' ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-6 h-6 sm:w-[26px] sm:h-[26px]'}
                />
              </span>

              <div className="flex-1 flex flex-col gap-xs min-w-0">
                <div className="flex flex-wrap items-center gap-xs sm:gap-sm min-w-0">
                  <span className="font-title text-title-lg text-on-surface min-w-0 [overflow-wrap:anywhere]">
                    {option.title}
                  </span>
                  {wasPreviouslyChosen ? (
                    <span className="inline-flex items-center max-w-full px-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm [overflow-wrap:anywhere]">
                      {t.addMethod.selectedTag}
                    </span>
                  ) : null}
                </div>
                <span className="font-body text-body-md text-on-surface-variant min-w-0 [overflow-wrap:anywhere]">
                  {option.description}
                </span>
              </div>

              <Icon
                name="chevronRight"
                className={`w-[22px] h-[22px] shrink-0 ${
                  isHighlighted ? 'text-primary' : 'text-on-surface-variant'
                }`}
              />
            </Link>
          );
        })}
      </section>

      <InfoAlert tone="neutral" icon="verified">
        {t.addMethod.reassuranceNote}
      </InfoAlert>
    </AppLayout>
  );
}
