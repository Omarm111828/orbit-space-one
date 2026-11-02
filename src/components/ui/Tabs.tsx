import React, { useRef, useId } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  const tabsListRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = index;
    if (e.key === 'ArrowRight') {
      newIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      newIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      newIndex = 0;
    } else if (e.key === 'End') {
      newIndex = tabs.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    onChange(tabs[newIndex].id);
    const buttons = tabsListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[newIndex]?.focus();
  };

  const activeContent = tabs.find((t) => t.id === activeTab)?.content;

  return (
    <div className={cn('w-full flex flex-col gap-6', className)}>
      <div
        ref={tabsListRef}
        role="tablist"
        aria-orientation="horizontal"
        className="inline-flex p-1 bg-[var(--semantic-surface-elevated)] border border-[var(--semantic-border-subtle)] rounded-xl backdrop-blur-md self-start max-w-full overflow-x-auto"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              id={tabId}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'px-4 py-2 text-xs sm:text-sm font-semibold font-display tracking-wider uppercase rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--semantic-border-focus)]',
                isActive
                  ? 'bg-[var(--semantic-action-primary-bg)] text-[var(--semantic-action-primary-fg)] shadow-sm'
                  : 'text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)]'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const tabId = `${baseId}-tab-${tab.id}`;
        const panelId = `${baseId}-panel-${tab.id}`;

        if (!isActive) return null;

        return (
          <div
            key={tab.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            tabIndex={0}
            className="w-full focus:outline-none"
          >
            {activeContent}
          </div>
        );
      })}
    </div>
  );
};
