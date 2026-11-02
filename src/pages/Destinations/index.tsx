import React, { useState, Suspense, lazy } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Sparkles, CheckCircle2 } from 'lucide-react';

const PlanetViewer = lazy(() =>
  import('@/components/3d/PlanetViewer').then((m) => ({ default: m.PlanetViewer }))
);

interface DestinationData {
  id: 'earth' | 'moon' | 'mars' | 'saturn';
  name: string;
  subtitle: string;
  badge: string;
  badgeVariant: 'orbital' | 'nominal' | 'warning' | 'neutral';
  apogee: string;
  duration: string;
  velocity: string;
  gravity: string;
  window: string;
  description: string;
  highlights: string[];
  itinerary: { day: string; title: string; desc: string }[];
  fictionalNote: string;
}

export const DestinationsPage: React.FC = () => {
  const [selectedPlanet, setSelectedPlanet] = useState<'earth' | 'moon' | 'mars' | 'saturn'>('earth');

  const destinations: Record<'earth' | 'moon' | 'mars' | 'saturn', DestinationData> = {
    earth: {
      id: 'earth',
      name: 'Earth Orbit Sanctuary',
      subtitle: 'Low-Earth Orbit Experience at 420 Kilometers',
      badge: 'DAILY FLIGHTS AVAILABLE',
      badgeVariant: 'nominal',
      apogee: '420 KM',
      duration: '3 to 7 Days',
      velocity: '27,600 KM/H',
      gravity: '0.00 G (Microgravity)',
      window: 'Bi-Weekly Launch Windows',
      description:
        'Circumnavigate planet Earth sixteen times every twenty-four hours. Watch city lights weave across continents and oceans sparkle in raw sunlight through private fused-silica observation cupolas.',
      highlights: [
        'Witness 16 sunrises and sunsets per orbital day',
        'Float weightlessly in the central 360-degree observation lounge',
        'Gourmet zero-gravity molecular dining crafted by master chefs',
        'Direct high-bandwidth quantum laser communications with Earth',
      ],
      itinerary: [
        { day: 'Day 01', title: 'Ascent and Orbital Insertion', desc: 'Vertical launch from Spaceport Florida, 8.5 minute burn to 420km apogee.' },
        { day: 'Day 02', title: 'Acoustic Acclimation and Free-Float', desc: 'Orientation in microgravity, private suite settling, evening earthrise view.' },
        { day: 'Day 03 to 06', title: 'Panoramic Science and Stargazing', desc: 'Auroral observation, deep-sky astrophotography, space walk simulation.' },
        { day: 'Day 07', title: 'De-Orbit and Oceanic Recovery', desc: 'Atmospheric deceleration, carbon-composite heat shield plasma descent.' },
      ],
      fictionalNote: 'Simulated orbital trajectory profile for demonstration purposes.',
    },
    moon: {
      id: 'moon',
      name: 'The Lunar Gateway',
      subtitle: 'Trans-Lunar Injection and Shackleton Crater Flyby',
      badge: 'HISTORIC LUNAR TRAJECTORY',
      badgeVariant: 'orbital',
      apogee: '384,400 KM',
      duration: '10 Days',
      velocity: '39,500 KM/H',
      gravity: '0.166 G (Surface Equivalent)',
      window: 'Quarterly Lunar Alignment Windows',
      description:
        'Follow in the footsteps of Apollo with twenty-first-century luxury. Break free from terrestrial gravity on a trans-lunar trajectory, culminating in close-range polar flybys of the lunar farside and Shackleton Crater.',
      highlights: [
        'Trans-Lunar Injection breakout accelerating to escape velocity',
        'Close-proximity 100km orbital flyby over the Moon south pole',
        'Uninterrupted view of Earthrise over lunar highland craters',
        'Lunar farside radio silence: pure acoustic peace beyond radio noise',
      ],
      itinerary: [
        { day: 'Day 01 to 03', title: 'Trans-Lunar Coast', desc: 'High-speed transit through cislunar space with panoramic observation.' },
        { day: 'Day 04 to 06', title: 'Lunar Polar Orbit Insertion', desc: 'Six low-altitude passes over lunar maria and ice-shadowed craters.' },
        { day: 'Day 07', title: 'Trans-Earth Injection Burn', desc: 'Engine burn slingshots the Starliner Apex toward terrestrial return.' },
        { day: 'Day 08 to 10', title: 'Homeward Coast and Splashdown', desc: 'Precision re-entry corridor and naval recovery in the Atlantic.' },
      ],
      fictionalNote: 'Fictional cislunar tourism flight profile for demonstration.',
    },
    mars: {
      id: 'mars',
      name: 'Mars Odyssey Horizon',
      subtitle: 'Interplanetary Expedition to the Red Planet',
      badge: 'INTERPLANETARY CLASS',
      badgeVariant: 'warning',
      apogee: '54.6M KM',
      duration: '180 Days (Transit)',
      velocity: '46,800 KM/H',
      gravity: '0.38 G (Centrifugal Habitat)',
      window: 'Synodic Window (Every 26 Months)',
      description:
        'The definitive milestone of private aerospace exploration. Travel across interplanetary space inside our rotating centrifugal habitat module, orbiting Mount Olympus and the chasms of Valles Marineris.',
      highlights: [
        'Rotating tethered centrifugal gravity section providing 0.38 G comfort',
        'Spectacular low-altitude orbital surveying of Mount Olympus',
        'Advanced life-support hydroponic gardens and private staterooms',
        'Inaugural membership in the Interplanetary Explorer Registry',
      ],
      itinerary: [
        { day: 'Month 01', title: 'Earth Departure and Spin Up', desc: 'Trans-Mars Injection burn followed by artificial gravity habitat deployment.' },
        { day: 'Month 02 to 05', title: 'Deep Solar Transit', desc: 'Scientific experiments, solar storm shelter drills, and astronomical study.' },
        { day: 'Month 06', title: 'Martian Aerocapture and Orbit', desc: 'Entering 300km science observation orbit around the Martian equator.' },
      ],
      fictionalNote: 'Simulated deep space human flight concept data.',
    },
    saturn: {
      id: 'saturn',
      name: 'Saturn Ring Concept',
      subtitle: 'Future Deep Solar System Visual Expedition',
      badge: 'FUTURE CONCEPT STUDY',
      badgeVariant: 'neutral',
      apogee: '1.4B KM',
      duration: 'Conceptual Study',
      velocity: 'Sub-Relativistic Concept',
      gravity: 'Artificial Spin Section',
      window: 'Advanced Propulsion Era',
      description:
        'A speculative technological vision of human transit to the outer solar system. Experience the majestic razor-thin shadows of Saturn rings and the hydrocarbon seas of Titan from an advanced fusion cruiser concept.',
      highlights: [
        'Spectacular flyby of Saturn A and B ring divisions',
        'Titan atmospheric probe visual tracking',
        'Cryo-hibernation pod architectural studies',
        'Next-generation magnetic containment fusion propulsion concept',
      ],
      itinerary: [
        { day: 'Phase 01', title: 'Fusion Acceleration Phase', desc: 'High specific impulse propulsion burns outside the asteroid belt.' },
        { day: 'Phase 02', title: 'Outer Planet Orbital Survey', desc: 'Ring-plane traversal and magnetospheric observation.' },
      ],
      fictionalNote: 'Futuristic design concept only. Non-operational research model.',
    },
  };

  const active = destinations[selectedPlanet];

  return (
    <PageWrapper
      title="Destinations | ORBIT"
      description="Explore human spaceflight trajectories: Earth Orbit, Lunar Gateway, Mars Odyssey, and Saturn Concept."
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-left">
        {/* Header Intro */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
            <Badge variant="orbital" showPulse>
              CELESTIAL FLIGHT CATALOG
            </Badge>
            <span className="text-xs font-mono text-[#FFB347]">
              FICTIONAL EXPEDITION PROFILES
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-[#F1F4FA] tracking-tight break-words">
            ORBITAL DESTINATIONS
          </h1>
          <p className="text-sm sm:text-base text-[#8993A6] max-w-2xl mt-3 leading-relaxed">
            Select an expedition target to inspect orbital mechanics, flight durations, and journey highlights engineered for civilian spaceflight.
          </p>
        </div>

        {/* Planet Selector Switcher */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-1.5 bg-[var(--semantic-surface-panel)] border border-[var(--semantic-border-subtle)] rounded-2xl mb-12 backdrop-blur-md shadow-[var(--shadow-panel)]">
          {(['earth', 'moon', 'mars', 'saturn'] as const).map((id) => {
            const isSelected = selectedPlanet === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedPlanet(id)}
                className={`py-2.5 sm:py-3 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold font-display uppercase tracking-wider transition-all duration-200 cursor-pointer select-none flex items-center justify-center gap-1.5 sm:gap-2 ${
                  isSelected
                    ? 'bg-[var(--semantic-action-primary-bg)] text-[var(--semantic-action-primary-fg)] shadow-[0_0_20px_var(--glow-cosmic-md)]'
                    : 'text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:bg-[var(--semantic-surface-subtle)]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-[var(--semantic-action-primary-fg)]' : 'bg-[var(--semantic-text-secondary)]'
                  }`}
                />
                <span>{id}</span>
              </button>
            );
          })}
        </div>

        {/* Main Planet Feature Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          {/* Planet Visualizer Column (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-label="Loading celestial visualizer"
                  className="w-full aspect-square max-w-[540px] lg:max-w-[620px] mx-auto rounded-3xl bg-[#070A12] border border-[var(--semantic-border-subtle)] shadow-[var(--shadow-panel)] flex items-center justify-center"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-[#59BFFF]/30 border-t-[#59BFFF] animate-spin" />
                </div>
              }
            >
              <PlanetViewer planetId={selectedPlanet} />
            </Suspense>
          </div>

          {/* Planet Details Column (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={active.badgeVariant} showPulse>
                {active.badge}
              </Badge>
              <span className="text-xs font-mono text-[#8993A6]">
                {active.fictionalNote}
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold font-display text-[#F1F4FA]">
              {active.name}
            </h2>
            <p className="text-sm font-mono text-[#59BFFF] uppercase tracking-wider -mt-3">
              {active.subtitle}
            </p>

            <p className="text-sm sm:text-base text-[#8993A6] leading-relaxed">
              {active.description}
            </p>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-[#101A2E]/70 border border-[#8993A6]/20">
                <span className="text-[11px] font-mono text-[#8993A6] block uppercase">Distance</span>
                <span className="text-base font-bold font-display text-[#F1F4FA]">{active.apogee}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101A2E]/70 border border-[#8993A6]/20">
                <span className="text-[11px] font-mono text-[#8993A6] block uppercase">Duration</span>
                <span className="text-base font-bold font-display text-[#59BFFF]">{active.duration}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101A2E]/70 border border-[#8993A6]/20">
                <span className="text-[11px] font-mono text-[#8993A6] block uppercase">Cruise Speed</span>
                <span className="text-base font-bold font-display text-[#F1F4FA]">{active.velocity}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101A2E]/70 border border-[#8993A6]/20">
                <span className="text-[11px] font-mono text-[#8993A6] block uppercase">Gravity</span>
                <span className="text-base font-bold font-display text-[#2EE59D]">{active.gravity}</span>
              </div>
            </div>

            {/* Action */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link to={`/booking?destination=${selectedPlanet}`}>
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Reserve {active.name}
                </Button>
              </Link>
              <Link to="/spacecraft">
                <Button variant="secondary" size="lg">
                  Inspect Starliner Apex
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Highlights & Itinerary Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#8993A6]/15">
          {/* Highlights (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="text-xl font-bold font-display text-[#F1F4FA] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#59BFFF]" aria-hidden="true" />
              <span>Expedition Highlights</span>
            </h3>
            <div className="flex flex-col gap-3">
              {active.highlights.map((item, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl bg-[#101A2E]/50 border border-[#8993A6]/20 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-sm text-[#F1F4FA] leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sequential Itinerary (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h3 className="text-xl font-bold font-display text-[#F1F4FA] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#59BFFF]" aria-hidden="true" />
              <span>Flight Timeline</span>
            </h3>
            <div className="flex flex-col gap-3">
              {active.itinerary.map((step, idx) => (
                <Card key={idx} className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono text-[#59BFFF] font-bold">
                      {step.day}
                    </span>
                    <span className="text-[10px] font-mono text-[#8993A6] uppercase">
                      FLIGHT PHASE
                    </span>
                  </div>
                  <h4 className="text-base font-bold font-display text-[#F1F4FA] mb-1">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#8993A6] leading-relaxed">
                    {step.desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
