import type { ReactNode } from 'react';
import { ButtonLink } from '../components/Button';
import { FormField } from '../components/FormField';
import { InfoAlert } from '../components/InfoAlert';
import { ReminderCard } from '../components/ReminderCard';
import { StatusBadge } from '../components/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import type { FlowHeaderProps } from '../components/layout/FlowHeader';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  getScreenById,
  ROUTES,
  SCREENS,
  type ScreenId,
} from '../routes/screens';

interface NavAction {
  label: string;
  to: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'tertiary';
}

interface ScreenPlaceholderConfig {
  flowHeader?: FlowHeaderProps;
  actions: NavAction[];
  note?: string;
  preview?: ReactNode;
  localizedTitle?: string;
  localizedSummary?: string;
}

export function ScreenPlaceholder({ screenId }: { screenId: ScreenId }) {
  const screen = getScreenById(screenId);
  const { state } = useAppState();
  const { t } = useTranslation();
  const sampleReminder = state.reminders[1] ?? state.reminders[0];

  const configById: Record<ScreenId, ScreenPlaceholderConfig> = {
    'welcome-language': {
      localizedTitle: t.placeholder.welcomeTitle,
      localizedSummary: t.placeholder.welcomeSummary,
      flowHeader: {
        brandHeader: true,
        stepBadgeText: t.common.stepBadge(1, 2),
      },
      actions: [
        {
          label: t.placeholder.continueToSetup,
          to: ROUTES.caregiverSetup,
          variant: 'primary',
        },
        {
          label: t.placeholder.skipToToday,
          to: ROUTES.today,
          variant: 'tertiary',
        },
      ],
      preview: (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-sm shadow-whisper">
          <span className="font-mono text-label-sm text-outline">
            {t.placeholder.welcomePreviewTag}
          </span>
          <p className="font-body text-body-md text-on-surface">
            {t.placeholder.welcomePreviewText}
          </p>
        </div>
      ),
    },
    'caregiver-setup': {
      localizedTitle: t.placeholder.setupTitle,
      localizedSummary: t.placeholder.setupSummary,
      flowHeader: {
        backTo: ROUTES.welcome,
        backLabel: t.common.back,
        stepBadgeText: t.common.stepBadge(2, 2),
      },
      actions: [
        {
          label: t.placeholder.continueToToday,
          to: ROUTES.today,
          variant: 'primary',
        },
        {
          label: t.placeholder.skipForNow,
          to: ROUTES.today,
          variant: 'tertiary',
        },
      ],
      preview: (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-md shadow-whisper">
          <span className="font-mono text-label-sm text-outline">
            {t.placeholder.setupPreviewTag}
          </span>
          <FormField
            id="preview-member-name"
            label={t.placeholder.setupFieldLabel}
            value={state.preferences.memberDisplayName}
            readOnly
            hint={t.placeholder.setupFieldHint}
          />
        </div>
      ),
    },
    'today-dashboard': {
      actions: [
        { label: 'Add reminder', to: ROUTES.addMethod, variant: 'primary' },
        {
          label: 'Preview demo reminder due',
          to: ROUTES.reminderDue,
          variant: 'accent',
        },
      ],
      preview: sampleReminder ? (
        <div className="flex flex-col gap-sm">
          <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
            <span className="font-mono text-label-sm text-outline min-w-0 [overflow-wrap:anywhere]">
              FOUNDATION PREVIEW • REMINDER CARD &amp; STATUS BADGE
            </span>
            <StatusBadge variant="demo" compact />
          </div>
          <ReminderCard reminder={sampleReminder} headingLevel="h2" />
        </div>
      ) : null,
    },
    'add-reminder-method': {
      flowHeader: {
        backTo: ROUTES.today,
        backLabel: 'Today',
        stepCurrent: 1,
        stepTotal: 3,
      },
      actions: [
        { label: 'Speak details', to: ROUTES.addVoice, variant: 'primary' },
        { label: 'Type details', to: ROUTES.addReview, variant: 'secondary' },
      ],
    },
    'add-reminder-voice': {
      flowHeader: {
        backTo: ROUTES.addMethod,
        backLabel: 'Back',
        stepCurrent: 2,
        stepTotal: 3,
      },
      note: 'Voice capture is deferred to a later prompt. No automatic transcription is simulated in the foundation.',
      actions: [
        { label: 'Type instead', to: ROUTES.addReview, variant: 'secondary' },
        { label: 'Cancel to Today', to: ROUTES.today, variant: 'tertiary' },
      ],
    },
    'add-reminder-review': {
      flowHeader: {
        backTo: ROUTES.addMethod,
        backLabel: 'Back',
        stepCurrent: 3,
        stepTotal: 3,
      },
      note: 'Reminder details must come strictly from user speech or typing and require explicit confirmation before saving.',
      actions: [
        {
          label: 'Preview saved screen',
          to: ROUTES.reminderSaved,
          variant: 'primary',
        },
        {
          label: 'Back to input method',
          to: ROUTES.addMethod,
          variant: 'secondary',
        },
      ],
      preview: (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-md shadow-whisper">
          <span className="font-mono text-label-sm text-outline">
            FOUNDATION PREVIEW • USER-ENTERED FIELDS
          </span>
          <FormField
            id="preview-medicine-name"
            label="Medicine name (required)"
            placeholder="User enters exact medicine name"
            readOnly
          />
          <FormField
            id="preview-time"
            label="Reminder time (required)"
            type="time"
            leadingIcon="schedule"
            readOnly
          />
        </div>
      ),
    },
    'reminder-saved': {
      flowHeader: {},
      actions: [
        { label: 'View today', to: ROUTES.today, variant: 'primary' },
        {
          label: 'Add another reminder',
          to: ROUTES.addMethod,
          variant: 'secondary',
        },
      ],
    },
    'reminder-due': {
      flowHeader: {
        closeTo: ROUTES.today,
        rightSlot: (
          <StatusBadge variant="demo" labelOverride="Demo reminder" compact />
        ),
      },
      note: 'In-app reminders fire only while the browser tab is open; background notifications when the browser is closed are not claimed.',
      actions: [
        { label: 'Taken', to: ROUTES.taken, variant: 'primary' },
        {
          label: 'Remind me later',
          to: ROUTES.remindLater,
          variant: 'secondary',
        },
        { label: 'Edit reminder', to: ROUTES.addReview, variant: 'tertiary' },
      ],
    },
    'taken-response': {
      flowHeader: {},
      actions: [
        { label: 'Back to Today', to: ROUTES.today, variant: 'primary' },
        {
          label: 'Open Family caregiver view',
          to: ROUTES.family,
          variant: 'secondary',
        },
      ],
    },
    'remind-me-later': {
      flowHeader: { backTo: ROUTES.reminderDue, backLabel: 'Back' },
      actions: [
        { label: 'Back to Today', to: ROUTES.today, variant: 'primary' },
        {
          label: 'Back to Reminder due',
          to: ROUTES.reminderDue,
          variant: 'secondary',
        },
      ],
    },
    'family-caregiver-view': {
      note: 'Same-device demo only: responses shown here come strictly from local in-app taps with no external messaging.',
      actions: [
        { label: 'Back to Today', to: ROUTES.today, variant: 'primary' },
        {
          label: 'Open Reminders list',
          to: ROUTES.reminders,
          variant: 'secondary',
        },
      ],
      preview: state.reminders[2] ? (
        <div className="flex flex-col gap-sm">
          <span className="font-mono text-label-sm text-outline">
            FOUNDATION PREVIEW • NEUTRAL CAREGIVER STATUS
          </span>
          <ReminderCard reminder={state.reminders[2]} headingLevel="h2" />
        </div>
      ) : null,
    },
    'reminders-list': {
      actions: [
        { label: 'Add reminder', to: ROUTES.addMethod, variant: 'primary' },
        { label: 'Back to Today', to: ROUTES.today, variant: 'secondary' },
      ],
      preview: state.reminders[0] ? (
        <div className="flex flex-col gap-sm">
          <span className="font-mono text-label-sm text-outline">
            FOUNDATION PREVIEW • SCHEDULE STATE CARD
          </span>
          <ReminderCard
            reminder={state.reminders[0]}
            badgeMode="schedule"
            headingLevel="h2"
          />
        </div>
      ) : null,
    },
    'settings-privacy': {
      actions: [
        { label: 'Back to Today', to: ROUTES.today, variant: 'primary' },
        {
          label: 'Open Caregiver setup',
          to: ROUTES.caregiverSetup,
          variant: 'secondary',
        },
      ],
    },
  };

  const config = configById[screen.id];
  const resolvedTitle = config.localizedTitle ?? screen.title;
  const resolvedSummary = config.localizedSummary ?? screen.summary;

  return (
    <AppLayout mode={screen.layout} flowHeader={config.flowHeader}>
      <section className="flex flex-col gap-md min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <span className="inline-flex items-center max-w-full px-md py-xs rounded-full bg-surface-container-low border border-outline-variant font-mono text-label-sm text-on-surface-variant [overflow-wrap:anywhere]">
            {t.placeholder.screenBadge(screen.number, SCREENS.length)}
          </span>
          <span className="font-mono text-label-sm text-outline min-w-0 [overflow-wrap:anywhere]">
            {screen.stitchFolder}
          </span>
        </div>

        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface [overflow-wrap:anywhere]">
          {resolvedTitle}
        </h1>

        <p className="font-body text-body-lg text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
          {resolvedSummary}
        </p>
      </section>

      <InfoAlert tone="info" title={t.placeholder.alertTitle}>
        {t.placeholder.alertBody(resolvedTitle)}
        {config.note ? ` ${config.note}` : ''}
      </InfoAlert>

      {config.preview}

      <section
        aria-label={t.placeholder.actionsAria}
        className="flex flex-col sm:flex-row flex-wrap gap-sm sm:gap-md pt-sm"
      >
        {config.actions.map((action) => (
          <ButtonLink
            key={`${action.to}-${action.label}`}
            to={action.to}
            variant={action.variant ?? 'primary'}
            className={screen.layout === 'flow' ? 'w-full sm:w-auto sm:flex-1' : 'w-full sm:w-auto'}
          >
            {action.label}
          </ButtonLink>
        ))}
      </section>
    </AppLayout>
  );
}
