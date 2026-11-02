import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useStorytellingTimeline(containerRef: React.RefObject<HTMLElement | null>) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Cinematic Hero Fade-In Sequence
      const heroItems = containerRef.current?.querySelectorAll('[data-reveal="hero"]');
      if (heroItems && heroItems.length > 0) {
        tlRef.current = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.9 } });
        tlRef.current.fromTo(
          heroItems,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, stagger: 0.12, clearProps: 'transform' }
        );
      }

      // 2. ScrollTrigger Section Reveals
      const scrollSections = containerRef.current?.querySelectorAll('[data-reveal="scroll"]');
      scrollSections?.forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [containerRef]);

  return tlRef;
}
