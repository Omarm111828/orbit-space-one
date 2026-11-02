import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { cn } from '@/lib/utils';
import { Orbit, Compass, Move3d } from 'lucide-react';
import { PlanetScene } from './PlanetScene';

export interface PlanetViewerProps {
  planetId?: 'earth' | 'moon' | 'mars' | 'saturn';
  className?: string;
  autoRotate?: boolean;
}

export const PlanetViewer: React.FC<PlanetViewerProps> = ({
  planetId = 'earth',
  className,
  autoRotate = true,
}) => {
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // WebGL Support Detection
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setHasWebGL(Boolean(gl));
    } catch {
      setHasWebGL(false);
    }
  }, []);

  // IntersectionObserver: Pause rendering when scrolled out of view for mobile GPU optimization
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Smooth rotation simulation for fallback projection
  useEffect(() => {
    if (!autoRotate || hasWebGL) return;
    const interval = setInterval(() => {
      setRotationAngle((prev) => (prev + 0.15) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, [autoRotate, hasWebGL]);

  const planetConfigs = {
    earth: {
      name: 'Earth Orbit Sanctuary',
      apogee: '420 KM APOGEE',
      telemetry: 'TRACK: INCLINATION 51.6°',
      accentColor: '#59BFFF',
      coronaGradient:
        'radial-gradient(circle, rgba(89,191,255,0.22) 0%, rgba(89,191,255,0.06) 65%, transparent 72%)',
      surfaceGradient:
        'radial-gradient(circle at 32% 28%, #1D8FE0 0%, #104C85 40%, #0B2545 75%, #050B14 100%)',
      hasClouds: true,
      hasRings: false,
    },
    moon: {
      name: 'The Lunar Gateway',
      apogee: '384,400 KM DISTANCE',
      telemetry: 'GRAVITY: 0.166 G (LUNAR)',
      accentColor: '#F1F4FA',
      coronaGradient:
        'radial-gradient(circle, rgba(241,244,250,0.18) 0%, rgba(241,244,250,0.04) 65%, transparent 72%)',
      surfaceGradient:
        'radial-gradient(circle at 32% 28%, #E2E7F2 0%, #8993A6 45%, #2B3342 75%, #070A12 100%)',
      hasClouds: false,
      hasRings: false,
    },
    mars: {
      name: 'Mars Odyssey Horizon',
      apogee: '54.6M KM DISTANCE',
      telemetry: 'DAY LENGTH: 24H 37M',
      accentColor: '#FF7350',
      coronaGradient:
        'radial-gradient(circle, rgba(255,115,80,0.25) 0%, rgba(255,115,80,0.06) 65%, transparent 72%)',
      surfaceGradient:
        'radial-gradient(circle at 32% 28%, #E05338 0%, #A3341D 40%, #5C190D 75%, #0A0503 100%)',
      hasClouds: true,
      hasRings: false,
    },
    saturn: {
      name: 'Saturn Ring Concept',
      apogee: '1.4B KM CONCEPT',
      telemetry: 'RING SYSTEM: 282,000 KM',
      accentColor: '#FFD166',
      coronaGradient:
        'radial-gradient(circle, rgba(255,209,102,0.22) 0%, rgba(255,209,102,0.05) 65%, transparent 72%)',
      surfaceGradient:
        'radial-gradient(circle at 32% 28%, #F4D35E 0%, #D4A373 40%, #8C5B32 75%, #1A1208 100%)',
      hasClouds: false,
      hasRings: true,
    },
  };

  const config = planetConfigs[planetId];

  return (
    <div
      ref={containerRef}
      className={cn(
        'preserve-dark relative w-full aspect-square max-w-[540px] lg:max-w-[620px] mx-auto flex items-center justify-center select-none overflow-hidden rounded-3xl bg-[#070A12] border border-[var(--semantic-border-subtle)] shadow-[var(--shadow-panel)]',
        className
      )}
      role="region"
      aria-label={`${config.name} 3D interactive celestial visualization`}
    >
      {/* Subtle Deep Space Vignette (Physically Plausible Contrast) */}
      <div
        className="absolute inset-4 rounded-full pointer-events-none opacity-15"
        style={{
          background: config.coronaGradient,
          filter: 'blur(36px)',
        }}
      />

      {/* 3D WebGL Canvas Layer */}
      {hasWebGL && isVisible ? (
        <div className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing">
          <Canvas
            shadows={planetId === 'saturn'}
            camera={{ position: [0, 0, 6.2], fov: 45, near: 0.1, far: 100 }}
            dpr={typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : [1, 1.5]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
          >
            <Suspense fallback={null}>
              <PlanetScene planetId={planetId} autoRotate={autoRotate} />
            </Suspense>
          </Canvas>
        </div>
      ) : (
        /* Graceful High-Fidelity CSS/SVG Fallback Projection */
        <div className="absolute inset-8 rounded-full border border-[#59BFFF]/20 bg-[#070A12]/80 backdrop-blur-sm overflow-hidden shadow-[inset_0_0_60px_rgba(0,0,0,0.9),0_0_40px_rgba(89,191,255,0.15)] flex items-center justify-center">
          <div
            className="relative w-[88%] h-[88%] rounded-full shadow-[inset_-30px_-30px_70px_rgba(7,10,18,0.98),inset_15px_15px_30px_rgba(89,191,255,0.4),0_0_50px_rgba(89,191,255,0.3)] overflow-hidden transition-transform duration-300"
            style={{ background: config.surfaceGradient }}
          >
            {config.hasClouds && (
              <div
                className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none"
                style={{
                  background:
                    planetId === 'earth'
                      ? 'radial-gradient(circle at 45% 40%, rgba(255,255,255,0.7) 0%, transparent 50%), radial-gradient(circle at 75% 70%, rgba(255,255,255,0.5) 0%, transparent 40%)'
                      : 'radial-gradient(circle at 45% 40%, rgba(255,190,170,0.5) 0%, transparent 50%), radial-gradient(circle at 75% 70%, rgba(255,190,170,0.3) 0%, transparent 40%)',
                  transform: `rotate(${rotationAngle * 1.5}deg)`,
                  transformOrigin: 'center center',
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Floating Status & Interaction Badges (preserve-dark keeps them crisp over cosmic void) */}
      <div className="preserve-dark absolute top-4 right-4 z-20 flex items-center gap-2 bg-[#070A12]/85 border border-[#8993A6]/20 px-3 py-1.5 rounded-full text-[11px] font-mono text-[#8993A6] backdrop-blur-md pointer-events-none">
        <Compass className="w-3.5 h-3.5 text-[#59BFFF]" aria-hidden="true" />
        <span className="text-[#F1F4FA] font-semibold uppercase">{planetId}</span>
        <span className="text-[#59BFFF] font-bold">| {config.apogee}</span>
      </div>

      <div className="preserve-dark absolute bottom-4 left-4 z-20 flex items-center gap-2 bg-[#070A12]/85 border border-[#8993A6]/20 px-3 py-1.5 rounded-full text-[11px] font-mono text-[#8993A6] backdrop-blur-md pointer-events-none">
        <Orbit className="w-3.5 h-3.5 text-[#2EE59D] animate-spin" aria-hidden="true" />
        <span>{config.telemetry}</span>
      </div>

      {/* Interactive 3D Orbit Drag Hint Badge */}
      <div className="preserve-dark absolute bottom-4 right-4 z-20 hidden sm:flex items-center gap-1.5 bg-[#070A12]/85 border border-[#8993A6]/20 px-3 py-1.5 rounded-full text-[11px] font-mono text-[#8993A6] backdrop-blur-md pointer-events-none">
        <Move3d className="w-3.5 h-3.5 text-[#59BFFF]" aria-hidden="true" />
        <span>DRAG TO ROTATE</span>
      </div>
    </div>
  );
};
