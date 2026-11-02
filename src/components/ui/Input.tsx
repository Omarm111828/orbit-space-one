import React, { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      helperText,
      errorMessage,
      id,
      disabled,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const isInvalid = Boolean(errorMessage);

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--semantic-text-primary)] font-display select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center w-full">
          {leftIcon && (
            <span className="absolute left-3.5 text-[var(--semantic-text-secondary)] pointer-events-none flex items-center justify-center">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={isInvalid}
            aria-describedby={
              isInvalid ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              'w-full min-w-0 h-11 px-4 bg-[var(--semantic-input-bg)] border border-[var(--semantic-input-border)] rounded-lg text-sm text-[var(--semantic-input-text)] placeholder:text-[var(--semantic-input-placeholder)] transition-all duration-200 outline-none',
              'focus:border-[var(--semantic-border-focus)] focus:ring-1 focus:ring-[var(--semantic-border-focus)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              leftIcon && 'pl-10',
              (rightIcon || isInvalid) && 'pr-10',
              isInvalid && 'border-[var(--semantic-border-critical)] focus:border-[var(--semantic-border-critical)] focus:ring-[var(--semantic-border-critical)]/50',
              className
            )}
            {...props}
          />

          {isInvalid ? (
            <span className="absolute right-3.5 text-[var(--semantic-border-critical)] pointer-events-none flex items-center">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          ) : (
            rightIcon && (
              <span className="absolute right-3.5 text-[var(--semantic-text-secondary)] pointer-events-none flex items-center">
                {rightIcon}
              </span>
            )
          )}
        </div>

        {isInvalid ? (
          <p id={errorId} className="text-xs text-[var(--semantic-border-critical)] font-medium flex items-center gap-1 mt-0.5">
            {errorMessage}
          </p>
        ) : (
          helperText && (
            <p id={helperId} className="text-xs text-[var(--semantic-text-secondary)] mt-0.5">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
