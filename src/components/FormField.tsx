import type { InputHTMLAttributes, Ref } from 'react';
import { Icon, type IconName } from './Icon';

export interface FormFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  leadingIcon?: IconName;
  tabular?: boolean;
  containerClassName?: string;
  inputRef?: Ref<HTMLInputElement>;
}

/**
 * Reusable text/time input field modeled on Stitch input-field-text and input-field-icon.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  leadingIcon,
  tabular = false,
  containerClassName = '',
  inputRef,
  type = 'text',
  ...inputProps
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <label htmlFor={id} className={`flex flex-col gap-xs w-full min-w-0 ${containerClassName}`}>
      <span className="font-label text-label-md text-on-surface [overflow-wrap:anywhere]">{label}</span>

      <div className="relative flex items-center min-w-0">
        {leadingIcon ? (
          <span className="absolute left-lg text-on-surface-variant pointer-events-none">
            <Icon name={leadingIcon} className="w-5 h-5" />
          </span>
        ) : null}

        <input
          ref={inputRef}
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={[
            'box-border w-full min-w-0 max-w-full min-h-[48px] py-md rounded-md bg-surface-container-lowest border text-on-surface placeholder:text-outline font-body text-body-lg transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2',
            leadingIcon ? 'pl-[2.75rem] pr-md sm:pr-lg' : 'px-md sm:px-lg',
            tabular || type === 'time' ? 'tabular-nums' : '',
            error
              ? 'border-destructive focus:border-destructive focus:ring-destructive/20'
              : 'border-outline-variant focus:border-secondary focus:ring-secondary/25',
          ]
            .filter(Boolean)
            .join(' ')}
          {...inputProps}
        />
      </div>

      {hint ? (
        <span id={hintId} className="font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
          {hint}
        </span>
      ) : null}

      {error ? (
        <span
          id={errorId}
          aria-live="polite"
          className="inline-flex items-start gap-xs font-body text-body-sm text-destructive [overflow-wrap:anywhere]"
        >
          <Icon name="info" className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{error}</span>
        </span>
      ) : null}
    </label>
  );
}
