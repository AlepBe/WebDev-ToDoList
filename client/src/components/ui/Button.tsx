import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'coral' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-tf-black text-white hover:bg-neutral-800 active:scale-[0.98] focus-visible:ring-black shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] border border-transparent',
  coral:
    'bg-tf-coral text-white hover:bg-tf-coral-dark active:scale-[0.98] focus-visible:ring-tf-coral shadow-[0_8px_20px_-6px_rgba(246,123,86,0.55)] border border-transparent',
  secondary:
    'bg-white/90 text-black hover:bg-white active:scale-[0.98] focus-visible:ring-tf-coral shadow-[0_4px_14px_-6px_rgba(24,18,43,0.12)] border border-white/80',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.98] focus-visible:ring-rose-500 shadow-xs border border-transparent',
  ghost:
    'bg-transparent text-neutral-700 hover:bg-white/70 hover:text-black focus-visible:ring-tf-coral border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs min-h-[34px]',
  md: 'px-4.5 py-2.5 text-sm min-h-[42px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
    </button>
  );
}
