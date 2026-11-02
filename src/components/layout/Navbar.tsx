import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Menu, X, ArrowUpRight, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/context/ThemeContext';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme, isDark } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change or Escape key
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const navLinks = [
    { label: 'Destinations', href: '/destinations' },
    { label: 'Experience', href: '/experience' },
    { label: 'Spacecraft', href: '/spacecraft' },
    { label: 'Mission Control', href: '/mission-control' },
    { label: 'Booking', href: '/booking' },
  ];

  return (
    <header
      className={cn(
        'fixed top-4 left-4 right-4 z-40 max-w-7xl mx-auto transition-all duration-300',
        scrolled ? 'top-3' : 'top-4'
      )}
    >
      <nav
        aria-label="Main Navigation"
        className={cn(
          'w-full px-5 py-3.5 flex items-center justify-between rounded-2xl border transition-all duration-300 backdrop-blur-xl',
          scrolled
            ? 'bg-[var(--semantic-nav-bg)] border-[var(--semantic-border-active)] shadow-[var(--shadow-panel)]'
            : 'bg-[var(--semantic-card-bg)] border-[var(--semantic-border-subtle)]'
        )}
      >
        {/* Brand Logo & Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-3 group outline-none focus-visible:ring-2 focus-visible:ring-[var(--semantic-border-focus)] rounded-lg p-1"
        >
          {/* Minimalist Orbital Mark */}
          <div className="relative w-8 h-8 rounded-full border border-[var(--semantic-border-active)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <div className="w-2.5 h-2.5 rounded-full bg-[var(--semantic-text-primary)] group-hover:bg-[var(--semantic-text-accent)] transition-colors" />
            <div
              className="absolute inset-0 border border-dashed border-[var(--semantic-border-active)] rounded-full animate-[spin_12s_linear_infinite]"
              style={{ transform: 'rotateX(60deg)' }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold font-display tracking-widest text-[var(--semantic-text-primary)]">
              ORBIT
            </span>
            <span className="text-[9px] font-mono tracking-widest text-[var(--semantic-text-secondary)] -mt-1 uppercase">
              Aerospace
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'px-3.5 py-2 text-xs lg:text-sm font-medium font-display tracking-wider uppercase rounded-lg transition-colors duration-200 outline-none select-none',
                  isActive
                    ? 'text-[var(--semantic-text-accent)] bg-[var(--semantic-action-primary-bg)]/12 font-semibold'
                    : 'text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)]'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA, Theme Toggle & Telemetry Indicator */}
        <div className="hidden md:flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            aria-pressed={!isDark}
            className="p-2 rounded-xl border border-[var(--semantic-border-subtle)] bg-[var(--semantic-surface-subtle)] text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:border-[var(--semantic-border-active)] transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[var(--semantic-border-focus)] cursor-pointer select-none flex items-center justify-center relative group min-h-[40px] min-w-[40px]"
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#FFB347] transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#287DB5] transition-transform duration-200 group-hover:-rotate-12" aria-hidden="true" />
            )}
            <span className="sr-only">{`Active theme: ${theme}. Click to switch to ${isDark ? 'light' : 'dark'} mode.`}</span>
          </button>

          <div className="hidden xl:flex items-center gap-2 text-xs font-mono text-[var(--semantic-text-secondary)] border-r border-[var(--semantic-border-subtle)] pr-3">
            <span className="w-2 h-2 rounded-full bg-[#2EE59D] animate-ping" />
            <span className="text-[var(--semantic-text-primary)]">T-48H</span>
            <span>PAD 39C</span>
          </div>

          <Link to="/booking">
            <Button variant="primary" size="sm" rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}>
              Reserve Flight
            </Button>
          </Link>
        </div>

        {/* Mobile Header Controls (Theme Toggle + Hamburger) */}
        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            aria-pressed={!isDark}
            className="p-2 rounded-lg border border-[var(--semantic-border-subtle)] bg-[var(--semantic-surface-subtle)] text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--semantic-border-focus)] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-[#FFB347]" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5 text-[#287DB5]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-lg text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--semantic-border-focus)] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden mt-2 p-5 bg-[var(--semantic-nav-bg)] border border-[var(--semantic-border-active)] rounded-2xl backdrop-blur-2xl shadow-[var(--shadow-modal)] animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'px-4 py-3 text-sm font-semibold font-display tracking-wider uppercase rounded-xl transition-colors',
                    isActive
                      ? 'bg-[var(--semantic-action-primary-bg)]/15 text-[var(--semantic-text-accent)]'
                      : 'text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)]'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Mobile Drawer Theme Switcher Row */}
            <div className="pt-3 mt-1 border-t border-[var(--semantic-border-subtle)] flex items-center justify-between px-1">
              <span className="text-xs font-mono text-[var(--semantic-text-secondary)] uppercase">
                THEME MODE
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase font-display border border-[var(--semantic-border-subtle)] bg-[var(--semantic-surface-panel)] text-[var(--semantic-text-primary)] hover:border-[var(--semantic-border-active)] transition-colors cursor-pointer min-h-[36px]"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#FFB347]" aria-hidden="true" />
                    <span>LIGHT THEME</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#287DB5]" aria-hidden="true" />
                    <span>DARK THEME</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-[var(--semantic-border-subtle)] mt-1 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--semantic-text-secondary)] px-1">
                <span>SYSTEM STATUS</span>
                <span className="text-[#2EE59D] font-semibold">ALL SYSTEMS NOMINAL</span>
              </div>
              <Link to="/booking" onClick={() => setIsOpen(false)} className="w-full">
                <Button variant="primary" size="md" className="w-full">
                  Reserve Flight
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
