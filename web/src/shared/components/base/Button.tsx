import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isBusy?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-sidebar text-sidebar-text hover:bg-sidebar-hover',
  secondary: 'border border-line bg-surface text-ink hover:bg-page',
  danger: 'bg-danger text-surface hover:opacity-90',
  ghost: 'text-ink hover:bg-page',
};

/** isBusy keeps the button disabled while a request runs, so nothing is sent twice. */
export function Button({
  variant = 'primary',
  isBusy = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
