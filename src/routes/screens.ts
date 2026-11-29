import type { IconName } from '../components/Icon';

export type ScreenLayoutMode = 'app' | 'flow';

export type ScreenId =
  | 'welcome-language'
  | 'caregiver-setup'
  | 'today-dashboard'
  | 'add-reminder-method'
  | 'add-reminder-voice'
  | 'add-reminder-review'
  | 'reminder-saved'
  | 'reminder-due'
  | 'taken-response'
  | 'remind-me-later'
  | 'family-caregiver-view'
  | 'reminders-list'
  | 'settings-privacy';

export interface ScreenDefinition {
  number: number;
  id: ScreenId;
  title: string;
  path: string;
  layout: ScreenLayoutMode;
  stitchFolder: string;
  summary: string;
}

export const SCREENS: readonly ScreenDefinition[] = [
  {
    number: 1,
    id: 'welcome-language',
    title: 'Welcome and language',
    path: '/welcome',
    layout: 'flow',
    stitchFolder: '1._welcome_language/code.html',
    summary:
      'Onboarding intro and English / हिन्दी language selector with Hindi voice-prompt example.',
  },
  {
    number: 2,
    id: 'caregiver-setup',
    title: 'Caregiver setup',
    path: '/caregiver-setup',
    layout: 'flow',
    stitchFolder: '2._caregiver_setup/code.html',
    summary:
      'Optional family member display name entry with quick-fill chips and browser-only demo storage note.',
  },
  {
    number: 3,
    id: 'today-dashboard',
    title: 'Today dashboard',
    path: '/today',
    layout: 'app',
    stitchFolder: '3._today_dashboard/code.html',
    summary:
      'Daily overview grouped by Morning, Afternoon, and Evening with quick add and demo reminder trigger.',
  },
  {
    number: 4,
    id: 'add-reminder-method',
    title: 'Add reminder: input method',
    path: '/add/method',
    layout: 'flow',
    stitchFolder: '4._add_reminder_input_method/code.html',
    summary:
      'Step 1 of 3 chooser letting the user pick Speak details or Type details.',
  },
  {
    number: 5,
    id: 'add-reminder-voice',
    title: 'Add reminder: voice capture',
    path: '/add/voice',
    layout: 'flow',
    stitchFolder: '5._add_reminder_voice_capture/code.html',
    summary:
      'Step 2 of 3 voice capture states (Listening, Microphone denied, Unsupported browser, Unclear speech).',
  },
  {
    number: 6,
    id: 'add-reminder-review',
    title: 'Add reminder: review and edit',
    path: '/add/review',
    layout: 'flow',
    stitchFolder: '6._add_reminder_review_edit/code.html',
    summary:
      'Step 3 of 3 read-back verification, read-aloud trigger, editable fields, and explicit confirmation.',
  },
  {
    number: 7,
    id: 'reminder-saved',
    title: 'Reminder saved',
    path: '/add/saved',
    layout: 'flow',
    stitchFolder: '7._reminder_saved/code.html',
    summary:
      'Confirmation screen summarizing user-provided reminder details saved in local browser storage.',
  },
  {
    number: 8,
    id: 'reminder-due',
    title: 'Reminder due',
    path: '/reminder-due',
    layout: 'flow',
    stitchFolder: '8._reminder_due/code.html',
    summary:
      'In-app reminder prompt showing medicine, entered dose, and large Taken or Remind me later actions.',
  },
  {
    number: 9,
    id: 'taken-response',
    title: 'Taken response',
    path: '/taken',
    layout: 'flow',
    stitchFolder: '9._taken_response/code.html',
    summary:
      'Calm confirmation recording the time and source ("User tap on Taken") neutrally.',
  },
  {
    number: 10,
    id: 'remind-me-later',
    title: 'Remind me later',
    path: '/remind-later',
    layout: 'flow',
    stitchFolder: '10._remind_me_later/code.html',
    summary:
      'In-app delay chooser (10 min, 20 min, 30 min, 1 hr) and updated reminder time confirmation.',
  },
  {
    number: 11,
    id: 'family-caregiver-view',
    title: 'Family caregiver view',
    path: '/family',
    layout: 'app',
    stitchFolder: '11._family_caregiver_view/code.html',
    summary:
      'Same-device caregiver view displaying recorded Taken and No response yet states from local taps.',
  },
  {
    number: 12,
    id: 'reminders-list',
    title: 'Reminders list',
    path: '/reminders',
    layout: 'app',
    stitchFolder: '12._reminders_list/code.html',
    summary:
      'Full schedule management list with Edit, Pause/Resume, Remove confirmation dialog, and empty state.',
  },
  {
    number: 13,
    id: 'settings-privacy',
    title: 'Settings and privacy',
    path: '/settings',
    layout: 'app',
    stitchFolder: '13._settings_privacy/code.html',
    summary:
      'Language preference, spoken prompt toggle, demo-data explanation, safety note, and clear-data control.',
  },
] as const;

export const SCREEN_MAP: Record<ScreenId, ScreenDefinition> = SCREENS.reduce(
  (acc, screen) => {
    acc[screen.id] = screen;
    return acc;
  },
  {} as Record<ScreenId, ScreenDefinition>,
);

export const ROUTES = {
  welcome: SCREEN_MAP['welcome-language'].path,
  caregiverSetup: SCREEN_MAP['caregiver-setup'].path,
  today: SCREEN_MAP['today-dashboard'].path,
  addMethod: SCREEN_MAP['add-reminder-method'].path,
  addVoice: SCREEN_MAP['add-reminder-voice'].path,
  addType: '/add/type',
  addReview: SCREEN_MAP['add-reminder-review'].path,
  reminderSaved: SCREEN_MAP['reminder-saved'].path,
  reminderDue: SCREEN_MAP['reminder-due'].path,
  taken: SCREEN_MAP['taken-response'].path,
  remindLater: SCREEN_MAP['remind-me-later'].path,
  family: SCREEN_MAP['family-caregiver-view'].path,
  reminders: SCREEN_MAP['reminders-list'].path,
  history: '/reminders/history',
  settings: SCREEN_MAP['settings-privacy'].path,
} as const;

export interface PrimaryNavItem {
  id: ScreenId;
  label: string;
  to: string;
  icon: IconName;
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  { id: 'today-dashboard', label: 'Today', to: ROUTES.today, icon: 'today' },
  { id: 'reminders-list', label: 'Reminders', to: ROUTES.reminders, icon: 'notifications' },
  { id: 'family-caregiver-view', label: 'Family', to: ROUTES.family, icon: 'group' },
  { id: 'settings-privacy', label: 'Settings', to: ROUTES.settings, icon: 'settings' },
] as const;

export function getScreenById(id: ScreenId): ScreenDefinition {
  return SCREEN_MAP[id];
}

export function isRouteActive(pathname: string, targetPath: string): boolean {
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}
