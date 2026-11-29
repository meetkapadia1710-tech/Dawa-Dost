import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  isOnlineStatus,
  isStandaloneDisplayMode,
  registerStaticShellServiceWorker,
  type BeforeInstallPromptEvent,
  type ServiceWorkerRegistrationState,
} from '../lib/pwa';

interface PwaContextValue {
  isOnline: boolean;
  isStandalone: boolean;
  canInstall: boolean;
  swState: ServiceWorkerRegistrationState;
  swUpdateAvailable: boolean;
  lastInstallOutcome: 'accepted' | 'dismissed' | null;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  applyServiceWorkerUpdate: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

export function PwaProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState<boolean>(() => isOnlineStatus());
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isStandaloneDisplayMode());
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [swState, setSwState] = useState<ServiceWorkerRegistrationState>('idle');
  const [lastInstallOutcome, setLastInstallOutcome] = useState<
    'accepted' | 'dismissed' | null
  >(null);

  const applySwUpdateRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const syncOnline = () => {
      setIsOnline(isOnlineStatus());
    };
    const syncStandalone = () => {
      setIsStandalone(isStandaloneDisplayMode());
    };

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setLastInstallOutcome('accepted');
    };

    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    window.addEventListener('visibilitychange', syncOnline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;
    mediaQuery?.addEventListener?.('change', syncStandalone);

    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.removeEventListener('visibilitychange', syncOnline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery?.removeEventListener?.('change', syncStandalone);
    };
  }, []);

  useEffect(() => {
    const controller = registerStaticShellServiceWorker({
      onStateChange: setSwState,
      onWaitingWorker: () => undefined,
    });
    applySwUpdateRef.current = controller.applyUpdate;
    return () => {
      controller.cleanup();
      applySwUpdateRef.current = () => undefined;
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'unavailable'
  > => {
    const promptEvent = deferredPrompt;
    if (!promptEvent || isStandalone) {
      return 'unavailable';
    }

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setDeferredPrompt(null);
      setLastInstallOutcome(choice.outcome);
      if (choice.outcome === 'accepted') {
        setIsStandalone(true);
      }
      return choice.outcome;
    } catch {
      setDeferredPrompt(null);
      return 'unavailable';
    }
  }, [deferredPrompt, isStandalone]);

  const applyServiceWorkerUpdate = useCallback(() => {
    applySwUpdateRef.current();
  }, []);

  const value = useMemo<PwaContextValue>(
    () => ({
      isOnline,
      isStandalone,
      canInstall: !isStandalone && deferredPrompt !== null,
      swState,
      swUpdateAvailable: swState === 'update-available',
      lastInstallOutcome,
      promptInstall,
      applyServiceWorkerUpdate,
    }),
    [
      applyServiceWorkerUpdate,
      deferredPrompt,
      isOnline,
      isStandalone,
      lastInstallOutcome,
      promptInstall,
      swState,
    ],
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error('usePwa must be used inside PwaProvider');
  }
  return ctx;
}
