import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

export interface CustomSelectProps {
  label?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  errorMessage?: string;
  className?: string;
}

interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  options,
  value: controlledValue,
  defaultValue,
  placeholder = 'Select an option',
  onChange,
  disabled = false,
  errorMessage,
  className,
}) => {
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue || options[0]?.value || ''
  );
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const id = useId();
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;
  const selectedOption = options.find((opt) => opt.value === currentValue);

  // Synchronize internal value if controlled value or options change
  useEffect(() => {
    if (defaultValue !== undefined && !isControlled) {
      setInternalValue(defaultValue);
    }
  }, [defaultValue, isControlled]);

  // Compute position relative to viewport: strongly prefer downward opening
  const calculatePosition = useCallback((): MenuPosition | null => {
    if (!triggerRef.current || typeof window === 'undefined') return null;

    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const margin = 6;
    const paddingFromViewport = 8;

    // Responsive max dropdown height: 240px on desktop, 200px on small mobile (< 640px)
    const isMobile = viewportWidth < 640;
    const maxDropdownHeight = isMobile ? 200 : 240;

    // Minimum usable height required to render downward
    // If space below is at least 140px (120px mobile), downward is strongly preferred
    const minUsableHeight = isMobile ? 120 : 140;

    // Only flip upward when space below is genuinely insufficient AND space above provides noticeably more room
    const placeAbove = spaceBelow < minUsableHeight && spaceAbove > spaceBelow;

    // Clamp horizontal position so menu does not overflow viewport on narrow mobile screens (320px–375px)
    const clampedWidth = Math.min(rect.width, viewportWidth - paddingFromViewport * 2);
    const clampedLeft = Math.max(
      paddingFromViewport,
      Math.min(rect.left, viewportWidth - clampedWidth - paddingFromViewport)
    );

    if (placeAbove) {
      const availableHeight = Math.max(100, spaceAbove - margin - paddingFromViewport);
      return {
        bottom: viewportHeight - rect.top + margin,
        left: clampedLeft,
        width: clampedWidth,
        maxHeight: Math.min(maxDropdownHeight, availableHeight),
        placement: 'top',
      };
    } else {
      const availableHeight = Math.max(100, spaceBelow - margin - paddingFromViewport);
      return {
        top: rect.bottom + margin,
        left: clampedLeft,
        width: clampedWidth,
        maxHeight: Math.min(maxDropdownHeight, availableHeight),
        placement: 'bottom',
      };
    }
  }, []);

  const openDropdown = useCallback(() => {
    if (disabled) return;
    const pos = calculatePosition();
    setMenuPosition(pos);
    const currentIndex = options.findIndex((opt) => opt.value === currentValue);
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    setIsOpen(true);
  }, [disabled, calculatePosition, options, currentValue]);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleDropdown = useCallback(() => {
    if (isOpen) {
      closeDropdown();
    } else {
      openDropdown();
    }
  }, [isOpen, closeDropdown, openDropdown]);

  // Track position during scroll and window resize
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      // If trigger is scrolled completely out of view, close dropdown
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        closeDropdown();
        return;
      }
      const updated = calculatePosition();
      if (updated) setMenuPosition(updated);
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, calculatePosition, closeDropdown]);

  // Close on outside pointer interaction (handling both mouse and touch outside the portal and trigger)
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (
        (triggerRef.current && triggerRef.current.contains(target)) ||
        (listboxRef.current && listboxRef.current.contains(target))
      ) {
        return;
      }
      closeDropdown();
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen, closeDropdown]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listboxRef.current) {
      const highlightedEl = listboxRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedEl && typeof highlightedEl.scrollIntoView === 'function') {
        highlightedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (option: SelectOption) => {
    if (!isControlled) setInternalValue(option.value);
    onChange?.(option.value);
    closeDropdown();
    triggerRef.current?.focus();
  };

  // Keyboard navigation compliant with WAI-ARIA Combobox / Listbox
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen) {
          const selected = options[highlightedIndex];
          if (selected) {
            handleSelect(selected);
          }
        } else {
          openDropdown();
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else {
          setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else {
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
        }
        break;
      case 'Home':
        if (isOpen) {
          e.preventDefault();
          setHighlightedIndex(0);
        }
        break;
      case 'End':
        if (isOpen) {
          e.preventDefault();
          setHighlightedIndex(options.length - 1);
        }
        break;
      case 'Escape':
        if (isOpen) {
          e.preventDefault();
          closeDropdown();
          triggerRef.current?.focus();
        }
        break;
      case 'Tab':
        if (isOpen) {
          closeDropdown();
        }
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full flex flex-col gap-1.5 text-left', className)}>
      {label && (
        <label
          id={labelId}
          className="text-xs font-semibold uppercase tracking-wider text-[var(--semantic-text-primary)] font-display select-none"
        >
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={label ? labelId : undefined}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen && options[highlightedIndex]
            ? `${listboxId}-opt-${options[highlightedIndex].value}`
            : undefined
        }
        disabled={disabled}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full h-11 px-4 flex items-center justify-between bg-[var(--semantic-input-bg)] border border-[var(--semantic-input-border)] rounded-lg text-sm text-[var(--semantic-input-text)] transition-all duration-200 outline-none cursor-pointer select-none',
          'hover:border-[var(--semantic-border-active)]',
          'focus-visible:border-[var(--semantic-border-focus)] focus-visible:ring-1 focus-visible:ring-[var(--semantic-border-focus)]',
          disabled && 'opacity-45 cursor-not-allowed',
          errorMessage && 'border-[var(--semantic-border-critical)]'
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-[var(--semantic-text-secondary)]')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-[var(--semantic-text-secondary)] transition-transform duration-200 shrink-0 ml-2',
            isOpen && 'rotate-180 text-[var(--semantic-text-accent)]'
          )}
          aria-hidden="true"
        />
      </button>

      {/* Render dropdown menu in React Portal directly on document.body to avoid parent card overflow-hidden clipping */}
      {isOpen &&
        menuPosition &&
        typeof document !== 'undefined' &&
        createPortal(
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={label ? labelId : undefined}
            style={{
              position: 'fixed',
              top: menuPosition.top !== undefined ? `${menuPosition.top}px` : undefined,
              bottom: menuPosition.bottom !== undefined ? `${menuPosition.bottom}px` : undefined,
              left: `${menuPosition.left}px`,
              width: `${menuPosition.width}px`,
              maxHeight: `${menuPosition.maxHeight}px`,
              zIndex: 9999,
            }}
            className={cn(
              'overflow-y-auto overscroll-contain bg-[var(--semantic-dropdown-bg)] border border-[var(--semantic-border-active)] rounded-xl shadow-[var(--shadow-modal)] py-1 px-1 backdrop-blur-2xl outline-none',
              // Custom sleek theme-aware scrollbar
              '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[var(--semantic-border-active)] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[var(--semantic-text-secondary)]'
            )}
          >
            {options.map((option, index) => {
              const isSelected = option.value === currentValue;
              const isHighlighted = index === highlightedIndex;

              return (
                <li
                  key={option.value}
                  id={`${listboxId}-opt-${option.value}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={cn(
                    'px-3.5 py-1.5 sm:py-2 mx-0.5 rounded-lg flex items-center justify-between text-sm cursor-pointer transition-colors duration-150 select-none',
                    isHighlighted
                      ? 'bg-[var(--semantic-action-primary-bg)]/12 text-[var(--semantic-text-accent)]'
                      : 'text-[var(--semantic-text-primary)]',
                    isSelected && 'font-semibold text-[var(--semantic-text-accent)] bg-[var(--semantic-action-primary-bg)]/8'
                  )}
                >
                  <div className="flex flex-col text-left pr-2">
                    <span className="font-medium text-sm leading-snug">{option.label}</span>
                    {option.sublabel && (
                      <span className="text-[11px] leading-tight text-[var(--semantic-text-secondary)] font-mono mt-0.5 opacity-90">
                        {option.sublabel}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-[var(--semantic-text-accent)] shrink-0 ml-2"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body
        )}

      {errorMessage && (
        <p className="text-xs text-[var(--semantic-border-critical)] font-medium mt-0.5">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
