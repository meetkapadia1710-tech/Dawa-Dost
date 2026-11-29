import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'tertiary'
  | 'subtle'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary shadow-whisper hover:opacity-95',
  secondary:
    'bg-surface-container-lowest text-primary border border-outline-variant hover:bg-primary-container',
  accent:
    'bg-secondary-container text-on-secondary-container border border-secondary/25 hover:opacity-90',
  tertiary: 'bg-transparent text-primary hover:bg-surface-container-low',
  subtle:
    'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container',
  destructive:
    'bg-destructive-container text-on-destructive-container border border-destructive/20 hover:bg-destructive hover:text-on-destructive',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-md py-xs text-label-md',
  md: 'min-h-[48px] px-lg py-sm text-label-lg',
  lg: 'min-h-[52px] px-xl py-md text-label-lg',
  xl: 'min-h-14 px-xl py-md text-label-lg',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-sm max-w-full text-center whitespace-normal leading-snug font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-45 disabled:pointer-events-none';

function getButtonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  fullWidth: boolean,
  pill: boolean,
  className?: string,
) {
  return [
    BASE_CLASSES,
    pill ? 'rounded-full' : 'rounded-md',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

interface SharedButtonVisualProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  pill?: boolean;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  children: ReactNode;
  className?: string;
}

export interface ButtonProps
  extends SharedButtonVisualProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'lg',
      fullWidth = false,
      pill = false,
      leadingIcon,
      trailingIcon,
      children,
      className,
      type = 'button',
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={getButtonClasses(variant, size, fullWidth, pill, className)}
        {...props}
      >
        {leadingIcon ? <Icon name={leadingIcon} className="w-5 h-5 shrink-0" /> : null}
        <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
        {trailingIcon ? <Icon name={trailingIcon} className="w-5 h-5 shrink-0" /> : null}
      </button>
    );
  },
);

export interface ButtonLinkProps
  extends SharedButtonVisualProps,
    Omit<LinkProps, 'children'> {}

export function ButtonLink({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  pill = false,
  leadingIcon,
  trailingIcon,
  children,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={getButtonClasses(variant, size, fullWidth, pill, className)} {...props}>
      {leadingIcon ? <Icon name={leadingIcon} className="w-5 h-5 shrink-0" /> : null}
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      {trailingIcon ? <Icon name={trailingIcon} className="w-5 h-5 shrink-0" /> : null}
    </Link>
  );
}
