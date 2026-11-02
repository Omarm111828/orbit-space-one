import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive' | 'elevated';
  as?: 'div' | 'article' | 'section';
}

export const Card: React.FC<CardProps> = ({
  className,
  variant = 'default',
  as: Component = 'div',
  children,
  ...props
}) => {
  const baseStyles =
    'rounded-2xl border transition-all duration-300 relative overflow-hidden';

  const variantStyles = {
    default:
      'bg-[var(--semantic-card-bg)] border-[var(--semantic-card-border)] backdrop-blur-md shadow-[var(--shadow-panel)]',
    interactive:
      'bg-[var(--semantic-card-bg)] border-[var(--semantic-card-border)] backdrop-blur-md hover:bg-[var(--semantic-card-hover-bg)] hover:border-[var(--semantic-card-hover-border)] hover:shadow-lg cursor-pointer',
    elevated:
      'bg-[var(--semantic-surface-elevated)] border-[var(--semantic-border-active)] shadow-[var(--shadow-modal)] backdrop-blur-lg',
  };

  return (
    <Component className={cn(baseStyles, variantStyles[variant], className)} {...props}>
      {children}
    </Component>
  );
};
