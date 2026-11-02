import React, { useState, useId } from 'react';
import { cn } from '@/lib/utils';

export interface TooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  className,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const id = useId();

  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
      aria-describedby={isVisible ? id : undefined}
    >
      {children}
      {isVisible && (
        <div
          id={id}
          role="tooltip"
          className={cn(
            'absolute z-50 px-2.5 py-1.5 text-xs text-[var(--semantic-text-primary)] bg-[var(--semantic-surface-elevated)] border border-[var(--semantic-border-subtle)] rounded-md shadow-lg pointer-events-none whitespace-normal max-w-xs break-words',
            positionStyles[position]
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
};
