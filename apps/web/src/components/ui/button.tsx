import { clsx } from 'clsx';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

export const buttonStyles = (variant: Variant = 'primary', size: Size = 'md') =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
    size === 'md' ? 'h-10 px-4' : 'h-8 px-3 text-xs',
    {
      primary: 'bg-brand text-white hover:bg-brand-dark',
      secondary: 'border border-line bg-surface hover:border-ink/30',
      ghost: 'text-muted hover:bg-ink/5 hover:text-ink',
      danger: 'border border-brand/30 bg-brand-soft text-brand-dark hover:border-brand',
    }[variant],
  );

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  pending?: boolean;
}

export function Button({ variant, size, pending, className, children, disabled, type = 'button', ...props }: Props) {
  return (
    <button type={type} className={clsx(buttonStyles(variant, size), className)} disabled={disabled || pending} aria-busy={pending} {...props}>
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={clsx(buttonStyles(variant, size), className)} {...props} />;
}
