import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isError?: boolean;
  isSelected?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isError = false,
      isSelected = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'relative inline-flex items-center justify-center font-semibold font-display transition-all duration-200 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--semantic-surface-canvas)] focus-visible:ring-[var(--semantic-border-focus)] disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none active:translate-y-[1px] min-h-[44px]';

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5 min-w-[44px]',
      md: 'px-5 py-2.5 text-sm rounded-lg gap-2 min-w-[44px]',
      lg: 'px-7 py-3.5 text-base rounded-xl gap-2.5 min-w-[44px]',
    };

    const variantStyles = {
      primary:
        'bg-[var(--semantic-action-primary-bg)] text-[var(--semantic-action-primary-fg)] hover:opacity-90 hover:shadow-md active:opacity-100',
      secondary:
        'bg-[var(--semantic-action-secondary-bg)] text-[var(--semantic-action-secondary-fg)] border border-[var(--semantic-action-secondary-border)] hover:bg-[var(--semantic-action-secondary-hover-bg)] active:opacity-90',
      ghost:
        'bg-transparent text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)] hover:text-[var(--semantic-text-accent)] active:opacity-90',
      destructive:
        'bg-[#FF5C5C] text-[#FFFFFF] hover:bg-[#E04343] hover:shadow-[0_0_20px_rgba(255,92,92,0.4)] active:bg-[#C23131]',
    };

    const errorStyles = isError
      ? 'border-[#FF5C5C] text-[#FF5C5C] ring-2 ring-[#FF5C5C]/50'
      : '';

    const selectedStyles = isSelected
      ? 'bg-[var(--semantic-text-primary)] text-[var(--semantic-text-inverse)] shadow-md'
      : '';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        aria-pressed={isSelected ? true : undefined}
        data-state={isError ? 'error' : isSelected ? 'selected' : 'default'}
        className={cn(
          baseStyles,
          sizeStyles[size],
          variantStyles[variant],
          errorStyles,
          selectedStyles,
          className
        )}
        {...props}
      >
        {isLoading && (
          <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" aria-hidden="true" />
        )}
        {!isLoading && leftIcon && (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <span className={cn('truncate', isLoading && 'opacity-0')}>{children}</span>
        {!isLoading && rightIcon && (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
