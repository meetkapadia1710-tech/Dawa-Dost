import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionFeedbackBanner, type ActionFeedbackVariant } from '../components/ActionFeedbackBanner';
import { AddReminderButton } from '../components/AddReminderButton';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { AppLayout } from '../components/layout/AppLayout';
import { SafetyNote } from '../components/layout/SafetyNote';
import { useAppState } from '../context/AppStateContext';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  type BrowserNotificationPermission,
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '../lib/notifications';
import {
  getSpeechRecognitionConstructor,
  queryMicrophonePermission,
  type MicrophonePermissionStatus,
} from '../lib/speech';
import { ROUTES } from '../routes/screens';

export function SettingsPrivacyPage() {
  const navigate = useNavigate();
  const {
    state,
    storageHealth,
    isSpeechSupported,
    setLanguage,
    setSpokenPromptsEnabled,
    setNotificationsEnabled,
    setHideDetails,
    clearDemoData,
    keepExistingStorageUntouched,
    retryPersistStorage,
  } = useAppState();
  const {
    isOnline,
    isStandalone,
    canInstall,
    swUpdateAvailable,
    promptInstall,
    applyServiceWorkerUpdate,
  } = usePwa();
  const { t, isHindi } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [statusVariant, setStatusVariant] =
    useState<ActionFeedbackVariant>('success');
  const [notifPermission, setNotifPermission] =
    useState<BrowserNotificationPermission>(() => getNotificationPermission());
  const [micPermission, setMicPermission] =
    useState<MicrophonePermissionStatus>('unknown');
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  const clearButtonRef = useRef<HTMLButtonElement | null>(null);

  const spokenPromptsEnabled = state.preferences.spokenPromptsEnabled;
  const hideDetailsEnabled = state.preferences.hideDetails;
  const speechInputSupported = Boolean(getSpeechRecognitionConstructor());
  const notifSupported = isNotificationSupported();
  const notificationsActive =
    notifSupported &&
    notifPermission === 'granted' &&
    state.preferences.notificationsEnabled;
  const memberName = state.preferences.memberDisplayName.trim();

  useEffect(() => {
    let active = true;
    const syncPermission = () => {
      setNotifPermission(getNotificationPermission());
      void queryMicrophonePermission().then((status) => {
        if (active) {
          setMicPermission(status);
        }
      });
    };
    syncPermission();
    window.addEventListener('focus', syncPermission);
    document.addEventListener('visibilitychange', syncPermission);
    return () => {
      active = false;
      window.removeEventListener('focus', syncPermission);
      document.removeEventListener('visibilitychange', syncPermission);
    };
  }, []);

  const handleToggleNotifications = async () => {
    if (!notifSupported || isRequestingPermission) return;

    if (notificationsActive) {
      setNotificationsEnabled(false);
      setStatusVariant('success');
      setStatusAnnouncement(`${t.settings.notificationsLabel}: ${t.settings.offText}`);
      return;
    }

    const latestPermission = getNotificationPermission();
    setNotifPermission(latestPermission);

    if (latestPermission === 'granted') {
      setNotificationsEnabled(true);
      setStatusVariant('success');
      setStatusAnnouncement(`${t.settings.notificationsLabel}: ${t.settings.onText}`);
      return;
    }

    if (latestPermission === 'denied') {
      setNotificationsEnabled(false);
      setStatusVariant('neutral');
      setStatusAnnouncement(t.settings.notificationsPermissionDeniedNote);
      return;
    }

    setIsRequestingPermission(true);
    try {
      const result = await requestNotificationPermission();
      setNotifPermission(result);
      const nextEnabled = result === 'granted';
      setNotificationsEnabled(nextEnabled);
      setStatusVariant(result === 'granted' ? 'success' : 'neutral');
      setStatusAnnouncement(
        result === 'granted'
          ? `${t.settings.notificationsLabel}: ${t.settings.onText}`
          : t.settings.notificationsPermissionDeniedNote,
      );
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const notificationsStatusNote = !notifSupported
    ? t.settings.notificationsUnsupportedNote
    : notifPermission === 'denied'
      ? t.settings.notificationsPermissionDeniedNote
      : notifPermission === 'granted'
        ? notificationsActive
          ? t.settings.notificationsPermissionGrantedOnNote
          : t.settings.notificationsPermissionGrantedOffNote
        : t.settings.notificationsPermissionDefaultNote;

  const handleCloseDialog = () => {
    setConfirmOpen(false);
  };

  const handleConfirmClear = () => {
    setConfirmOpen(false);
    clearDemoData();
    navigate(ROUTES.welcome, {
      replace: true,
      state: { clearedDemoData: true },
    });
  };

  return (
    <AppLayout mode="app">
      {/* Header */}
      <section className="flex flex-col gap-xs min-w-0">
        <h1 className="font-headline text-headline-lg text-on-surface [overflow-wrap:anywhere]">
          {t.settings.heading}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant max-w-prose [overflow-wrap:anywhere]">
          {t.settings.subtitle}
        </p>
        <div className="sm:hidden pt-xs">
          <AddReminderButton className="shadow-whisper" />
        </div>
      </section>

      <ActionFeedbackBanner
        variant={statusVariant}
        message={statusAnnouncement}
        onDismiss={() => setStatusAnnouncement('')}
        dismissLabel={t.common.dismiss}
      />

      {/* Preferences Card */}
      <section
        aria-label={t.settings.prefsAria}
        className="bg-surface-container-lowest border border-outline-variant rounded-lg divide-y divide-outline-variant shadow-whisper"
      >
        {/* App Language */}
        <div className="p-md sm:p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md min-w-0">
          <div className="flex flex-col gap-xs min-w-0 flex-1">
            <span
              id="settings-language-label"
              className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
            >
              {t.settings.languageLabel}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {isHindi ? t.settings.languageDescHi : t.settings.languageDescEn}
            </span>
          </div>

          <div
            role="group"
            aria-labelledby="settings-language-label"
            className="inline-flex flex-wrap w-full sm:w-auto sm:shrink-0 rounded-md border border-outline-variant bg-surface-container-low p-xs gap-xs max-w-full"
          >
            <button
              type="button"
              aria-pressed={!isHindi}
              onClick={() => {
                setLanguage('en');
                setStatusVariant('success');
                setStatusAnnouncement(t.settings.englishBtn);
              }}
              className={`flex-1 sm:flex-initial min-h-[44px] px-md sm:px-lg py-xs rounded-sm font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                !isHindi
                  ? 'bg-primary text-on-primary shadow-whisper'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              {t.settings.englishBtn}
            </button>
            <button
              type="button"
              aria-pressed={isHindi}
              onClick={() => {
                setLanguage('hi');
                setStatusVariant('success');
                setStatusAnnouncement(t.settings.hindiBtn);
              }}
              className={`flex-1 sm:flex-initial min-h-[44px] px-md sm:px-lg py-xs rounded-sm font-label text-label-md font-devanagari transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                isHindi
                  ? 'bg-primary text-on-primary shadow-whisper'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              {t.settings.hindiBtn}
            </button>
          </div>
        </div>

        {/* Spoken Prompts */}
        <div className="p-md sm:p-xl flex flex-col sm:flex-row sm:items-center justify-between gap-md min-w-0">
          <div className="flex flex-col gap-xs min-w-0">
            <span
              id="settings-spoken-label"
              className="font-title text-title-md text-on-surface"
            >
              {t.settings.spokenLabel}
            </span>
            <span
              id="settings-spoken-desc"
              className="font-body text-body-sm text-on-surface-variant"
            >
              {t.settings.spokenDesc}{' '}
              <span className="text-outline">
                {isSpeechSupported
                  ? t.settings.speechSupportedNote
                  : t.settings.speechUnsupportedNote}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-md self-start sm:self-center shrink-0">
            <span
              aria-hidden="true"
              className={`font-label text-label-md min-w-[36px] text-right ${
                spokenPromptsEnabled ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {spokenPromptsEnabled ? t.settings.onText : t.settings.offText}
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={spokenPromptsEnabled}
              aria-labelledby="settings-spoken-label"
              aria-describedby="settings-spoken-desc"
              onClick={() => {
                const next = !spokenPromptsEnabled;
                setSpokenPromptsEnabled(next);
                setStatusVariant('success');
                setStatusAnnouncement(
                  `${t.settings.spokenLabel}: ${next ? t.settings.onText : t.settings.offText}`,
                );
              }}
              className={`relative inline-flex h-11 w-16 shrink-0 items-center rounded-full p-1 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest ${
                spokenPromptsEnabled ? 'bg-primary' : 'bg-outline-variant'
              }`}
            >
              <span
                className={`inline-block h-8 w-8 rounded-full bg-surface-container-lowest shadow-whisper transition-transform duration-state-change ${
                  spokenPromptsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Browser Notifications (Optional, Privacy-Preserving) */}
        <div className="p-md sm:p-xl flex flex-col gap-md min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md min-w-0">
            <div className="flex flex-col gap-xs min-w-0 flex-1">
              <span
                id="settings-notifications-label"
                className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
              >
                {t.settings.notificationsLabel}
              </span>
              <span
                id="settings-notifications-desc"
                className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]"
              >
                {t.settings.notificationsDesc}{' '}
                <span className="text-outline">{notificationsStatusNote}</span>
              </span>
            </div>

            {notifSupported ? (
              <div className="flex items-center gap-md self-start sm:self-center shrink-0">
                <span
                  aria-hidden="true"
                  className={`font-label text-label-md min-w-[36px] text-right ${
                    notificationsActive
                      ? 'text-primary'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {notifPermission === 'denied'
                    ? t.settings.notificationsBlockedBadge
                    : notificationsActive
                      ? t.settings.onText
                      : t.settings.offText}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationsActive}
                  aria-labelledby="settings-notifications-label"
                  aria-describedby="settings-notifications-desc"
                  disabled={isRequestingPermission}
                  onClick={handleToggleNotifications}
                  className={`relative inline-flex h-11 w-16 shrink-0 items-center rounded-full p-1 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest ${
                    notificationsActive ? 'bg-primary' : 'bg-outline-variant'
                  } ${notifPermission === 'denied' ? 'opacity-70' : ''}`}
                >
                  <span
                    className={`inline-block h-8 w-8 rounded-full bg-surface-container-lowest shadow-whisper transition-transform duration-state-change ${
                      notificationsActive ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ) : (
              <span className="self-start sm:self-center max-w-full rounded-full bg-surface-container-low border border-outline-variant px-md py-xs font-label text-label-md text-on-surface-variant [overflow-wrap:anywhere]">
                {t.settings.notificationsUnavailableBadge}
              </span>
            )}
          </div>

          <div className="rounded-md bg-surface-container-low px-md py-sm flex items-start gap-sm min-w-0">
            <Icon
              name="schedule"
              className="w-5 h-5 text-secondary shrink-0 mt-0.5"
            />
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <span className="font-label text-label-md text-on-surface [overflow-wrap:anywhere]">
                {t.settings.tabOpenLimitHeading}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                {t.settings.tabOpenLimitBody}
              </span>
            </div>
          </div>
        </div>

        {/* Hide Medicine Details (Display Setting Only) */}
        <div className="p-md sm:p-xl flex flex-col gap-md min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md min-w-0">
            <div className="flex flex-col gap-xs min-w-0 flex-1">
              <span
                id="settings-hide-details-label"
                className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
              >
                {t.hideDetails.settingsLabel}
              </span>
              <span
                id="settings-hide-details-desc"
                className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]"
              >
                {t.hideDetails.settingsDesc}
              </span>
            </div>

            <div className="flex items-center gap-md self-start sm:self-center shrink-0">
              <span
                aria-hidden="true"
                className={`font-label text-label-md min-w-[36px] text-right ${
                  hideDetailsEnabled ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {hideDetailsEnabled ? t.settings.onText : t.settings.offText}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={hideDetailsEnabled}
                aria-labelledby="settings-hide-details-label"
                aria-describedby="settings-hide-details-desc"
                onClick={() => {
                  const next = !hideDetailsEnabled;
                  setHideDetails(next);
                  setStatusVariant('success');
                  setStatusAnnouncement(
                    `${t.hideDetails.settingsLabel}: ${next ? t.settings.onText : t.settings.offText}`,
                  );
                }}
                className={`relative inline-flex h-11 w-16 shrink-0 items-center rounded-full p-1 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest ${
                  hideDetailsEnabled ? 'bg-primary' : 'bg-outline-variant'
                }`}
              >
                <span
                  className={`inline-block h-8 w-8 rounded-full bg-surface-container-lowest shadow-whisper transition-transform duration-state-change ${
                    hideDetailsEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Data Storage Explanation */}
      <section
        aria-labelledby="about-demo-data-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-md shadow-whisper min-w-0"
      >
        <div className="flex items-center gap-sm min-w-0">
          <Icon name="devices" className="w-5 h-5 text-secondary shrink-0" />
          <h2
            id="about-demo-data-heading"
            className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
          >
            {t.settings.aboutHeading}
          </h2>
        </div>

        <p className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]">
          {t.settings.aboutBody}
        </p>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-sm pt-sm border-t border-outline-variant/60 font-body text-body-sm min-w-0">
          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <dt className="font-label text-label-sm text-outline [overflow-wrap:anywhere]">
              {t.settings.profileStatLabel}
            </dt>
            <dd className="font-semibold text-on-surface [overflow-wrap:anywhere]">
              {memberName || t.settings.noneSet}
            </dd>
          </div>
          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <dt className="font-label text-label-sm text-outline [overflow-wrap:anywhere]">
              {t.settings.remindersStatLabel}
            </dt>
            <dd className="font-semibold text-on-surface tabular-nums">
              {state.reminders.length}
            </dd>
          </div>
          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <dt className="font-label text-label-sm text-outline [overflow-wrap:anywhere]">
              {t.settings.spokenStatLabel}
            </dt>
            <dd className="font-semibold text-on-surface [overflow-wrap:anywhere]">
              {spokenPromptsEnabled ? t.settings.onText : t.settings.offText}
            </dd>
          </div>
        </dl>
      </section>

      {/* Browser Storage Status & Recovery */}
      <section
        aria-labelledby="storage-status-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-md shadow-whisper min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <div className="flex items-center gap-sm min-w-0 flex-1">
            <Icon name="devices" className="w-5 h-5 text-secondary shrink-0" />
            <h2
              id="storage-status-heading"
              className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
            >
              {t.storage.settingsCardHeading}
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-xs max-w-full px-md py-xs rounded-full font-label text-label-sm [overflow-wrap:anywhere] ${
              storageHealth.mode === 'ok'
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {storageHealth.mode === 'ok'
              ? t.storage.statusHealthyLabel
              : storageHealth.mode === 'full'
                ? t.storage.statusFullLabel
                : storageHealth.mode === 'corrupt'
                  ? t.storage.statusCorruptLabel
                  : t.storage.statusUnavailableLabel}
          </span>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant">
          {storageHealth.mode === 'ok'
            ? t.storage.settingsHealthyBody
            : t.storage.settingsFallbackBody}
        </p>

        {storageHealth.mode === 'corrupt' ? (
          <div className="flex flex-wrap items-center gap-sm pt-xs">
            {!storageHealth.userAcknowledgedKeepUntouched ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  keepExistingStorageUntouched();
                  setStatusVariant('neutral');
                  setStatusAnnouncement(t.storage.keepUntouchedDoneBanner);
                }}
              >
                {t.storage.keepUntouchedBtn}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="destructive"
              size="md"
              leadingIcon="delete"
              onClick={() => setConfirmOpen(true)}
            >
              {t.settings.clearConfirmBtn}
            </Button>
          </div>
        ) : storageHealth.mode !== 'ok' ? (
          <div className="flex flex-wrap items-center gap-sm pt-xs">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leadingIcon="refresh"
              onClick={() => {
                const res = retryPersistStorage();
                if (res.persisted) {
                  setStatusVariant('success');
                  setStatusAnnouncement(t.storage.retrySaveSuccessBanner);
                } else {
                  setStatusVariant('warning');
                  setStatusAnnouncement(
                    res.issue === 'full'
                      ? t.storage.retrySaveFullBanner
                      : t.storage.retrySaveUnavailableBanner,
                  );
                }
              }}
            >
              {t.storage.retrySaveBtn}
            </Button>
          </div>
        ) : null}
      </section>

      {/* Voice Input & Microphone Privacy Explanation */}
      <section
        aria-labelledby="voice-privacy-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-md shadow-whisper min-w-0"
      >
        <div className="flex items-center gap-sm min-w-0">
          <Icon name="mic" className="w-5 h-5 text-secondary shrink-0" />
          <h2
            id="voice-privacy-heading"
            className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
          >
            {t.settings.voicePrivacyHeading}
          </h2>
        </div>

        <div className="flex flex-col gap-sm min-w-0">
          <div className="rounded-md bg-surface-container-low px-md py-sm flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-on-surface [overflow-wrap:anywhere]">
              {t.settings.voicePrivacyMicTitle}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.settings.voicePrivacyMicBody}
            </p>
          </div>

          <div className="rounded-md bg-surface-container-low px-md py-sm flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-on-surface [overflow-wrap:anywhere]">
              {t.settings.voicePrivacySpeechTitle}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.settings.voicePrivacySpeechBody}
            </p>
          </div>

          <div className="rounded-md bg-surface-container-low px-md py-sm flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-on-surface [overflow-wrap:anywhere]">
              {t.settings.voicePrivacyFallbackTitle}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.settings.voicePrivacyFallbackBody}
            </p>
          </div>
        </div>

        <div className="rounded-md border border-outline-variant/80 px-md py-sm flex flex-col gap-0.5 min-w-0">
          <span className="font-label text-label-sm text-outline [overflow-wrap:anywhere]">
            {t.settings.voicePrivacyStatusLabel}
          </span>
          <span className="font-body text-body-sm font-medium text-on-surface [overflow-wrap:anywhere]">
            {!speechInputSupported
              ? t.settings.voiceStatusUnsupported
              : micPermission === 'granted'
                ? t.settings.voiceStatusGranted
                : micPermission === 'denied'
                  ? t.settings.voiceStatusDenied
                  : micPermission === 'prompt'
                    ? t.settings.voiceStatusPrompt
                    : t.settings.voiceStatusUnknown}
          </span>
        </div>
      </section>

      {/* Offline Use & App Installation */}
      <section
        aria-labelledby="offline-install-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md sm:p-xl flex flex-col gap-md shadow-whisper min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-sm min-w-0">
          <div className="flex items-center gap-sm min-w-0 flex-1">
            <Icon
              name={isOnline ? 'devices' : 'wifiOff'}
              className="w-5 h-5 text-secondary shrink-0"
            />
            <h2
              id="offline-install-heading"
              className="font-title text-title-md text-on-surface [overflow-wrap:anywhere]"
            >
              {t.pwa.settingsHeading}
            </h2>
          </div>
          <span
            data-testid="settings-connection-status"
            className={`inline-flex items-center max-w-full px-sm py-xs rounded-full font-label text-label-sm [overflow-wrap:anywhere] ${
              isOnline
                ? 'bg-success-container text-on-success-container'
                : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            {isOnline ? t.pwa.statusOnlinePill : t.pwa.statusOfflinePill}
          </span>
        </div>

        <div className="flex flex-col gap-sm min-w-0">
          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.pwa.offlineCapabilitiesBody}
            </p>
          </div>

          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.pwa.voiceOfflineSettingsNote}
            </p>
          </div>

          <div className="rounded-md bg-surface-container-low px-md py-sm min-w-0">
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.pwa.closedAppLimitationNote}
            </p>
          </div>
        </div>

        {swUpdateAvailable ? (
          <div className="rounded-md border border-primary/25 bg-primary-container/35 px-md py-sm flex flex-col sm:flex-row sm:items-center justify-between gap-sm min-w-0">
            <p className="font-body text-body-sm text-on-surface min-w-0 [overflow-wrap:anywhere]">
              {t.pwa.updateReadyBody}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leadingIcon="refresh"
              onClick={applyServiceWorkerUpdate}
              className="w-full sm:w-auto sm:shrink-0"
            >
              {t.pwa.reloadToUpdateBtn}
            </Button>
          </div>
        ) : null}

        <div
          aria-label={t.pwa.installCardAria}
          className="rounded-md border border-outline-variant/80 px-md py-sm flex flex-col gap-sm min-w-0"
        >
          {canInstall ? (
            <>
              <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
                {t.pwa.installAvailableNote}
              </p>
              <div>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  leadingIcon="download"
                  onClick={async () => {
                    const outcome = await promptInstall();
                    if (outcome === 'accepted') {
                      setStatusVariant('success');
                      setStatusAnnouncement(t.pwa.installSuccessBanner);
                    } else if (outcome === 'dismissed') {
                      setStatusVariant('neutral');
                      setStatusAnnouncement(t.pwa.installDismissedBanner);
                    }
                  }}
                  className="w-full sm:w-auto"
                >
                  {t.pwa.installAppBtn}
                </Button>
              </div>
            </>
          ) : isStandalone ? (
            <p className="font-body text-body-sm text-on-surface font-medium [overflow-wrap:anywhere]">
              {t.pwa.installedStatusNote}
            </p>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
              {t.pwa.installGuidanceNote}
            </p>
          )}
        </div>
      </section>

      {/* Healthcare Safety Note */}
      <SafetyNote variant="banner" />

      {/* Clear Demo Data Action */}
      <section
        aria-labelledby="clear-demo-heading"
        className="pt-md border-t border-outline-variant flex flex-col gap-md"
      >
        <div className="flex flex-col gap-xs">
          <h2
            id="clear-demo-heading"
            className="font-title text-title-md text-on-surface"
          >
            {t.settings.resetHeading}
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            {t.settings.resetBody}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-md">
          <Button
            ref={clearButtonRef}
            type="button"
            variant="destructive"
            size="md"
            leadingIcon="delete"
            onClick={() => setConfirmOpen(true)}
            className="w-full sm:w-auto"
          >
            {t.settings.clearBtn}
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title={t.settings.clearDialogTitle}
        description={
          storageHealth.mode === 'corrupt'
            ? t.settings.clearCorruptDialogBody
            : t.settings.clearDialogBody(
                memberName,
                state.reminders.length,
              )
        }
        confirmLabel={t.settings.clearConfirmBtn}
        cancelLabel={t.common.cancel}
        onCancel={handleCloseDialog}
        onConfirm={handleConfirmClear}
        returnFocusRef={clearButtonRef}
      />
    </AppLayout>
  );
}
