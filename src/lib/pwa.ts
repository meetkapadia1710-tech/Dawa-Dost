export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export type ServiceWorkerRegistrationState =
  | 'idle'
  | 'unsupported'
  | 'registered'
  | 'update-available'
  | 'failed';

export function isOnlineStatus(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const standaloneMedia =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone =
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    return Boolean(standaloneMedia || iosStandalone);
  } catch {
    return false;
  }
}

export interface RegisterStaticShellResult {
  cleanup: () => void;
  applyUpdate: () => void;
}

/**
 * Registers the static-only service worker in production builds without breaking the
 * application when service workers are unsupported or registration fails.
 */
export function registerStaticShellServiceWorker(callbacks: {
  onStateChange: (state: ServiceWorkerRegistrationState) => void;
  onWaitingWorker: (worker: ServiceWorker | null) => void;
}): RegisterStaticShellResult {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !navigator.serviceWorker
  ) {
    callbacks.onStateChange('unsupported');
    return {
      cleanup: () => undefined,
      applyUpdate: () => undefined,
    };
  }

  // Only register in production builds so Vite dev HMR is never intercepted by static SW caching.
  if (!import.meta.env.PROD) {
    callbacks.onStateChange('idle');
    return {
      cleanup: () => undefined,
      applyUpdate: () => undefined,
    };
  }

  let disposed = false;
  let waitingWorker: ServiceWorker | null = null;
  let userApprovedReload = false;
  let registrationRef: ServiceWorkerRegistration | null = null;
  let updateFoundHandler: (() => void) | null = null;

  const markUpdateAvailable = (worker: ServiceWorker | null) => {
    if (disposed || !worker) return;
    waitingWorker = worker;
    callbacks.onWaitingWorker(worker);
    callbacks.onStateChange('update-available');
  };

  const handleControllerChange = () => {
    if (userApprovedReload && typeof window !== 'undefined') {
      userApprovedReload = false;
      window.location.reload();
    }
  };

  try {
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

    navigator.serviceWorker
      .register(`${normalizedBaseUrl}sw.js`, { scope: normalizedBaseUrl })
      .then((registration) => {
        if (disposed) return;
        registrationRef = registration;

        if (registration.waiting && navigator.serviceWorker.controller) {
          markUpdateAvailable(registration.waiting);
        } else {
          callbacks.onStateChange('registered');
        }

        updateFoundHandler = () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (disposed) return;
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              markUpdateAvailable(registration.waiting ?? installing);
            }
          });
        };

        registration.addEventListener('updatefound', updateFoundHandler);
      })
      .catch(() => {
        if (!disposed) {
          callbacks.onStateChange('failed');
        }
      });
  } catch {
    callbacks.onStateChange('failed');
    return {
      cleanup: () => undefined,
      applyUpdate: () => undefined,
    };
  }

  return {
    cleanup: () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange,
      );
      if (registrationRef && updateFoundHandler) {
        registrationRef.removeEventListener('updatefound', updateFoundHandler);
      }
    },
    applyUpdate: () => {
      if (!waitingWorker) return;
      userApprovedReload = true;
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    },
  };
}
