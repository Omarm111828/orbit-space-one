import React, { useEffect, useState } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export interface PageWrapperProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({
  children,
  title = 'ORBIT: Your Universe. Your Journey.',
  description = 'Experience commercial space tourism with ORBIT. Premium orbital, lunar, and deep space exploration.',
}) => {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    document.title = title;

    // Update Meta Description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);

    // Update Open Graph & Twitter Tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    const twTitle = document.querySelector('meta[property="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', title);

    const twDesc = document.querySelector('meta[property="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', description);

    // Announce page change to assistive technology
    setAnnouncement(`Navigated to ${title}`);
    window.scrollTo(0, 0);
  }, [title, description]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--semantic-surface-canvas)] text-[var(--semantic-text-primary)] relative selection:bg-[#59BFFF] selection:text-[#070A12]">
      {/* Accessible Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--semantic-action-primary-bg)] focus:text-[var(--semantic-action-primary-fg)] focus:font-semibold focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--semantic-text-primary)]"
      >
        Skip to main content
      </a>

      {/* Screen-reader route announcement */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      {/* Global Background Starlight Ambient Texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-40 z-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(89, 191, 255, 0.08) 0%, transparent 60%), radial-gradient(circle at 85% 30%, rgba(148, 124, 255, 0.05) 0%, transparent 50%)',
        }}
        aria-hidden="true"
      />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 w-full z-10 pt-20 outline-none">
        {children}
      </main>

      <Footer />
    </div>
  );
};
