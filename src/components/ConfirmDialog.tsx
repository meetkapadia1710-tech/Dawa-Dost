import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  detailsSlot?: ReactNode;
  variant?: 'destructive' | 'primary';
  confirmLabel: string;
  cancelLabel: string;
  icon?: IconName;
  confirmIcon?: IconName;
  onCancel: () => void;
  onConfirm: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Accessible modal confirmation dialog that moves focus inside on open,
 * traps Tab / Shift+Tab keyboard navigation within its controls,
 * closes on Escape or backdrop tap, and restores focus on close.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  detailsSlot,
  variant = 'destructive',
  confirmLabel,
  cancelLabel,
  icon = 'delete',
  confirmIcon = 'delete',
  onCancel,
  onConfirm,
  returnFocusRef,
}: ConfirmDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      if (!wasOpenRef.current) {
        const active = document.activeElement;
        triggerElementRef.current =
          returnFocusRef?.current ??
          (active instanceof HTMLElement ? active : null);
      }
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        cancelBtnRef.current?.focus() ??
          dialogRef.current
            ?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
            ?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const fallbackEl = returnFocusRef?.current ?? null;
      const candidate = triggerElementRef.current;
      triggerElementRef.current = null;
      const frame = window.requestAnimationFrame(() => {
        if (candidate && candidate.isConnected) {
          candidate.focus();
        } else if (fallbackEl && fallbackEl.isConnected) {
          fallbackEl.focus();
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [open, returnFocusRef]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
        return;
      }

      if (event.key !== 'Tab') return;

      const container = dialogRef.current;
      if (!container) return;

      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || !container.contains(active) || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || !container.contains(active) || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] sm:p-lg bg-scrim/45"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className="w-full max-w-md max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl bg-surface-container-lowest border border-outline-variant p-lg sm:p-xl shadow-lg flex flex-col gap-md sm:gap-lg focus:outline-none"
      >
        <header className="flex items-start gap-md min-w-0">
          <span
            className={`inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
              variant === 'primary'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-destructive-container text-on-destructive-container'
            }`}
          >
            <Icon name={icon} className="w-5 h-5" />
          </span>
          <div className="flex flex-col gap-xs min-w-0 flex-1">
            <h2
              id={titleId}
              className="font-headline text-headline-md text-on-surface [overflow-wrap:anywhere]"
            >
              {title}
            </h2>
            <p
              id={bodyId}
              className="font-body text-body-md text-on-surface-variant [overflow-wrap:anywhere]"
            >
              {description}
            </p>
          </div>
        </header>

        {detailsSlot ? (
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-md flex flex-col gap-xs min-w-0">
            {detailsSlot}
          </div>
        ) : null}

        <footer className="flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-sm shrink-0">
          <Button
            ref={cancelBtnRef}
            type="button"
            variant="secondary"
            size="md"
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            size="md"
            leadingIcon={confirmIcon}
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </footer>
      </div>
    </div>
  );
}
