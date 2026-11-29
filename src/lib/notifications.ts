export type BrowserNotificationPermission =
  | NotificationPermission
  | 'unsupported';

/**
 * Checks whether the browser exposes the Web Notifications API.
 */
export function isNotificationSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.Notification === 'function'
  );
}

/**
 * Returns the current browser notification permission without triggering a prompt.
 */
export function getNotificationPermission(): BrowserNotificationPermission {
  if (!isNotificationSupported()) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

/**
 * Requests browser notification permission ONLY in response to an explicit user opt-in action.
 */
export async function requestNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (!isNotificationSupported()) {
    return 'unsupported';
  }

  const current = window.Notification.permission;
  if (current !== 'default') {
    return current;
  }

  try {
    const result = await window.Notification.requestPermission();
    return result;
  } catch {
    return getNotificationPermission();
  }
}

export interface PrivacyNotificationOptions {
  body: string;
  tag?: string;
  onClick?: () => void;
}

/**
 * Displays a privacy-preserving notification without any medicine name, dose text,
 * or health information. Fails gracefully if the runtime blocks Notification construction.
 */
export function showPrivacyPreservingNotification({
  body,
  tag = 'dawa-dost-due',
  onClick,
}: PrivacyNotificationOptions): Notification | null {
  if (!isNotificationSupported()) {
    return null;
  }
  if (window.Notification.permission !== 'granted') {
    return null;
  }

  try {
    const notification = new window.Notification('Dawa Dost', {
      body,
      tag,
    });
    notification.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore window focus restrictions gracefully.
      }
      onClick?.();
      notification.close();
    };
    return notification;
  } catch {
    // Some mobile runtimes throw on `new Notification(...)`; in-app alerts still work.
    return null;
  }
}
