import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'nominal' | 'warning' | 'critical' | 'orbital' | 'neutral';
  showPulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'orbital',
  showPulse = false,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium font-mono uppercase tracking-wider border select-none';

  const variantStyles = {
    nominal:
      'bg-[var(--semantic-status-nominal-bg)] text-[var(--semantic-status-nominal-fg)] border-[var(--semantic-status-nominal-fg)]/30',
    warning:
      'bg-[var(--semantic-status-warning-bg)] text-[var(--semantic-status-warning-fg)] border-[var(--semantic-status-warning-fg)]/30',
    critical:
      'bg-[var(--semantic-status-critical-bg)] text-[var(--semantic-status-critical-fg)] border-[var(--semantic-status-critical-fg)]/30',
    orbital:
      'bg-[var(--semantic-action-primary-bg)]/12 text-[var(--semantic-text-accent)] border-[var(--semantic-border-active)]',
    neutral:
      'bg-[var(--semantic-surface-subtle)] text-[var(--semantic-text-secondary)] border-[var(--semantic-border-subtle)]',
  };

  const dotStyles = {
    nominal: 'bg-[var(--semantic-status-nominal-fg)]',
    warning: 'bg-[var(--semantic-status-warning-fg)]',
    critical: 'bg-[var(--semantic-status-critical-fg)]',
    orbital: 'bg-[var(--semantic-text-accent)]',
    neutral: 'bg-[var(--semantic-text-secondary)]',
  };

  return (
    <span className={cn(baseStyles, variantStyles[variant], className)} {...props}>
      {showPulse ? (
        <span className="relative flex h-2 w-2 mr-0.5" aria-hidden="true">
          <span
            className={cn(
              'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
              dotStyles[variant]
            )}
          />
          <span
            className={cn('relative inline-flex rounded-full h-2 w-2', dotStyles[variant])}
          />
        </span>
      ) : (
        <span
          className={cn('inline-block h-1.5 w-1.5 rounded-full mr-0.5', dotStyles[variant])}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
};
