import React, { useState, useRef, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useStorytellingTimeline } from '@/hooks/useStorytellingTimeline';

const PlanetViewer = lazy(() =>
  import('@/components/3d/PlanetViewer').then((m) => ({ default: m.PlanetViewer }))
);
import {
  ArrowRight,
  ChevronRight,
  Flame,
  Maximize2,
  Radio,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const mainRef = useRef<HTMLDivElement>(null);
  useStorytellingTimeline(mainRef);

  const journeySteps = [
    {
      num: '01',
      title: 'Cosmonaut Academy',
      phase: 'PRE-FLIGHT PREPARATION',
      duration: '4 Days',
      description:
        'Custom high-G centrifuge acclimation, zero-gravity parabolic flight training, and personalized mission briefing at Spaceport Florida.',
    },
    {
      num: '02',
      title: 'Orbital Ascent',
      phase: 'LAUNCH SEQUENCE',
      duration: '8.5 Minutes',
      description:
        'Vertical liftoff aboard the Starliner Apex, accelerating through Mach 3.2 until atmospheric cutoff into peaceful low-Earth orbit.',
    },
    {
      num: '03',
      title: 'Zero-Gravity Living',
      phase: 'MICROGRAVITY TRANSITION',
      duration: 'Full Voyage',
      description:
        'Unbuckle into complete weightlessness. Experience custom Michelin-inspired space dining and private acoustic sleep alcoves.',
    },
    {
      num: '04',
      title: 'The Overview Effect',
      phase: 'OBSERVATION DECK',
      duration: 'Every 90 Mins',
      description:
        'Gaze through the 360-degree fused silica observation cupola as sunrise ignites the blue atmospheric curve of planet Earth.',
    },
    {
      num: '05',
      title: 'Homecoming',
      phase: 'ATMOSPHERIC RETURN',
      duration: '35 Minutes',
      description:
        'Precision automated de-orbit burn, protected by carbon-composite thermal shielding, followed by a gentle oceanic recovery.',
    },
  ];

  return (
    <PageWrapper
      title="ORBIT: Your Universe. Your Journey."
      description="Experience the pinnacle of commercial spaceflight with ORBIT. Private low-Earth orbital voyages, lunar expeditions, and deep Martian exploration."
    >
      <div ref={mainRef}>
        {/* =========================================================================
            SECTION 01: CINEMATIC HERO
            ========================================================================= */}
        <section className="relative min-h-[calc(100vh-5rem)] flex items-center justify-center px-6 lg:px-8 py-12 lg:py-20 overflow-hidden">
          {/* Atmospheric Glow Backdrops */}
          <div
            className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-[#59BFFF]/10 rounded-full blur-[140px] pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-[#947CFF]/10 rounded-full blur-[120px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center z-10">
            {/* Left Editorial Narrative Column (7 Columns) */}
            <div className="lg:col-span-7 flex flex-col gap-6 text-left">
              <div data-reveal="hero" className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Badge variant="orbital" showPulse>
                  ORBITAL FLIGHT PROGRAM VII
                </Badge>
                <span className="text-xs font-mono text-[#8993A6]">
                  LAT: 28.5721° N, LON: 80.6480° W
                </span>
              </div>

              <h1 data-reveal="hero" className="text-3xl sm:text-6xl xl:text-7xl font-bold font-display text-[#F1F4FA] tracking-tight leading-[1.08] max-w-[20ch] break-words">
                THE UNIVERSE IS YOURS.
              </h1>

              <p data-reveal="hero" className="text-base sm:text-lg text-[#8993A6] max-w-[55ch] leading-relaxed">
                Experience our living planet without borders. Private low-Earth orbital stays, lunar trajectories, and deep Martian exploration engineered for the modern explorer.
              </p>

              {/* CTAs & Quick Info */}
              <div data-reveal="hero" className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/destinations">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Explore Destinations
                  </Button>
                </Link>
                <Link to="/experience">
                  <Button variant="secondary" size="lg">
                    Discover Our Experience
                  </Button>
                </Link>
              </div>

              {/* Micro Telemetry Bar */}
              <div data-reveal="hero" className="pt-6 border-t border-[#8993A6]/15 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg text-left">
              <div>
                <span className="block text-[11px] font-mono text-[#8993A6] uppercase tracking-wider">
                  Orbital Apogee
                </span>
                <span className="text-base sm:text-lg font-bold font-display text-[#F1F4FA]">
                  420 KM
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-mono text-[#8993A6] uppercase tracking-wider">
                  Velocity
                </span>
                <span className="text-base sm:text-lg font-bold font-display text-[#59BFFF]">
                  27,600 KM/H
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-mono text-[#8993A6] uppercase tracking-wider">
                  Next Launch
                </span>
                <span className="text-base sm:text-lg font-bold font-display text-[#2EE59D]">
                  T-48 HOURS
                </span>
              </div>
            </div>
          </div>

          {/* Right 3D Planetary Integration Column (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-label="Loading interactive celestial visualization"
                  className="w-full aspect-square max-w-[540px] lg:max-w-[620px] mx-auto rounded-3xl bg-[#070A12] border border-[var(--semantic-border-subtle)] shadow-[var(--shadow-panel)] flex items-center justify-center"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-[#59BFFF]/30 border-t-[#59BFFF] animate-spin" />
                </div>
              }
            >
              <PlanetViewer planetId="earth" />
            </Suspense>
          </div>
        </div>

        {/* Scroll Prompt */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-xs font-mono text-[#8993A6]/70">
          <span>SCROLL TO EXPLORE</span>
          <div className="w-4 h-7 rounded-full border border-[#8993A6]/30 flex items-start justify-center p-1">
            <span className="w-1 h-2 rounded-full bg-[#59BFFF] animate-bounce" />
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 02: FEATURED DESTINATIONS (Asymmetric Grid)
          ========================================================================= */}
      <section data-reveal="scroll" className="py-24 px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-left">
          <div>
            <Badge variant="neutral" className="mb-3">
              SELECTABLE EXPEDITIONS
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#F1F4FA]">
              CHOOSE YOUR HORIZON.
            </h2>
          </div>
          <Link to="/destinations">
            <Button variant="ghost" rightIcon={<ArrowRight className="w-4 h-4" />}>
              View All 4 Destinations
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Lead Card (Earth Orbit - 7 Columns) */}
          <Card
            variant="interactive"
            className="md:col-span-7 p-8 flex flex-col justify-between min-h-[460px] bg-gradient-to-br from-[#101A2E]/90 to-[#070A12]/95"
          >
            <div className="flex items-start justify-between">
              <Badge variant="orbital" showPulse>
                DAILY FLIGHTS
              </Badge>
              <span className="text-xs font-mono text-[#8993A6]">APOGEE: 420 KM</span>
            </div>

            <div className="my-8">
              <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#F1F4FA] mb-2">
                Earth Orbit Experience
              </h3>
              <p className="text-sm text-[#8993A6] max-w-md leading-relaxed">
                Circumnavigate the globe every 90 minutes. Witness sixteen sunrises in twenty-four hours from private luxury cupola suites.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#8993A6]/15">
              <div className="flex items-center gap-6 text-xs font-mono">
                <div>
                  <span className="text-[#8993A6] block">DURATION</span>
                  <span className="text-[#F1F4FA] font-bold">3 to 7 Days</span>
                </div>
                <div>
                  <span className="text-[#8993A6] block">PASSENGERS</span>
                  <span className="text-[#F1F4FA] font-bold">6 Explorers</span>
                </div>
              </div>
              <Link to="/destinations">
                <Button variant="primary" size="sm" rightIcon={<ChevronRight className="w-3.5 h-3.5" />}>
                  Explore Trajectory
                </Button>
              </Link>
            </div>
          </Card>

          {/* Card 2 (The Moon - 5 Columns) */}
          <Card
            variant="interactive"
            className="md:col-span-5 p-8 flex flex-col justify-between min-h-[460px] bg-gradient-to-br from-[#101A2E]/80 to-[#0B0E17]/95"
          >
            <div className="flex items-start justify-between">
              <Badge variant="neutral">LUNAR GATEWAY</Badge>
              <span className="text-xs font-mono text-[#8993A6]">384,400 KM</span>
            </div>

            <div className="my-8">
              <h3 className="text-2xl font-bold font-display text-[#F1F4FA] mb-2">
                The Lunar Gateway
              </h3>
              <p className="text-sm text-[#8993A6] leading-relaxed">
                Trans-lunar injection journey with close-range lunar orbital passes and historic Earthrise observation over Shackleton Crater.
              </p>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-[#8993A6]/15">
              <div className="text-xs font-mono">
                <span className="text-[#8993A6] block">DURATION</span>
                <span className="text-[#F1F4FA] font-bold">10 Days</span>
              </div>
              <Link to="/destinations">
                <Button variant="secondary" size="sm" rightIcon={<ChevronRight className="w-3.5 h-3.5" />}>
                  View Mission
                </Button>
              </Link>
            </div>
          </Card>

          {/* Card 3 (Mars - Full Width / 12 Columns) */}
          <Card
            variant="interactive"
            className="md:col-span-12 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 bg-gradient-to-r from-[#101A2E]/90 via-[#162238]/70 to-[#281111]/40 border-[#FF7350]/20"
          >
            <div className="flex flex-col gap-3 max-w-2xl text-left">
              <div className="flex items-center gap-3">
                <Badge variant="warning">DEEP SPACE PIONEER</Badge>
                <span className="text-xs font-mono text-[#FF7350]">54.6 MILLION KM</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#F1F4FA]">
                Mars Odyssey: The Red Horizon
              </h3>
              <p className="text-sm text-[#8993A6] leading-relaxed">
                The defining human expedition of the century. Interplanetary transit with full artificial gravity spin modules and orbital mapping of Valles Marineris.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0">
              <div className="text-left text-xs font-mono border-l border-[#8993A6]/20 pl-4">
                <span className="text-[#8993A6] block">STATUS</span>
                <span className="text-[#FFB347] font-bold">RESERVATIONS OPEN</span>
              </div>
              <Link to="/booking">
                <Button variant="primary" size="md">
                  Inquire Expedition
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* =========================================================================
          SECTION 03: THE PASSENGER JOURNEY (Sequential Storytelling)
          ========================================================================= */}
      <section data-reveal="scroll" className="py-24 px-6 lg:px-8 bg-[#0B0E17]/60 border-y border-[#8993A6]/10">
        <div className="max-w-7xl mx-auto w-full">
          <div className="mb-14 text-left">
            <Badge variant="orbital" className="mb-3">
              THE FLIGHT SEQUENCE
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#F1F4FA]">
              HOW YOU REACH THE STARS.
            </h2>
            <p className="text-sm sm:text-base text-[#8993A6] max-w-xl mt-2 leading-relaxed">
              From terrestrial pre-flight conditioning to peaceful microgravity re-entry.
            </p>
          </div>

          {/* Desktop Interactive Journey Grid & Mobile Stack */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {journeySteps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.num}
                  onClick={() => setActiveStep(idx)}
                  className={`p-6 rounded-2xl border transition-all duration-300 text-left cursor-pointer select-none flex flex-col justify-between min-h-[300px] ${
                    isActive
                      ? 'bg-[#101A2E] border-[#59BFFF] shadow-[0_0_24px_rgba(89,191,255,0.2)]'
                      : 'bg-[#101A2E]/40 border-[#8993A6]/20 hover:border-[#8993A6]/40 hover:bg-[#101A2E]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold font-mono text-[#59BFFF]">
                        {step.num}
                      </span>
                      <span className="text-[10px] font-mono text-[#8993A6] uppercase tracking-wider">
                        {step.duration}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono font-semibold tracking-wider text-[#59BFFF] uppercase block mb-1">
                      {step.phase}
                    </span>

                    <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-3">
                      {step.title}
                    </h3>

                    <p className="text-xs text-[#8993A6] leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#8993A6]/10 flex items-center gap-1.5 text-xs font-mono text-[#59BFFF]">
                    <span>STEP {idx + 1} OF 5</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 04: OUR FLEET (ORBIT Starliner Apex)
          ========================================================================= */}
      <section data-reveal="scroll" className="py-24 px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Description Column */}
          <div className="lg:col-span-5 text-left flex flex-col gap-6">
            <Badge variant="nominal" showPulse>
              FLEET FLAGSHIP
            </Badge>

            <h2 className="text-3xl sm:text-5xl font-bold font-display text-[#F1F4FA]">
              STARLINER APEX
            </h2>

            <p className="text-sm sm:text-base text-[#8993A6] leading-relaxed">
              The ORBIT Starliner Apex represents the pinnacle of commercial orbital craft. Engineered with a delta-lifting aerodynamic body, dual vacuum methalox aerospikes, and a pressurized 240 m³ luxury passenger cabin.
            </p>

            {/* Technical Specifications Matrix */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#101A2E]/60 border border-[#8993A6]/20">
                <span className="text-xs font-mono text-[#8993A6] block uppercase">Hull Length</span>
                <span className="text-lg font-bold font-display text-[#F1F4FA]">42.4 METERS</span>
              </div>
              <div className="p-4 rounded-xl bg-[#101A2E]/60 border border-[#8993A6]/20">
                <span className="text-xs font-mono text-[#8993A6] block uppercase">Wingspan</span>
                <span className="text-lg font-bold font-display text-[#F1F4FA]">14.8 METERS</span>
              </div>
              <div className="p-4 rounded-xl bg-[#101A2E]/60 border border-[#8993A6]/20">
                <span className="text-xs font-mono text-[#8993A6] block uppercase">Cabin Volume</span>
                <span className="text-lg font-bold font-display text-[#59BFFF]">240 M³</span>
              </div>
              <div className="p-4 rounded-xl bg-[#101A2E]/60 border border-[#8993A6]/20">
                <span className="text-xs font-mono text-[#8993A6] block uppercase">Capacity</span>
                <span className="text-lg font-bold font-display text-[#2EE59D]">6 SUITES</span>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/spacecraft">
                <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Explore Full Fleet Engineering
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Fleet Schematic Visualization */}
          <div className="lg:col-span-7">
            <Card className="p-8 sm:p-10 relative overflow-hidden bg-gradient-to-br from-[#101A2E] to-[#070A12] border-[#59BFFF]/30">
              <div className="flex items-center justify-between pb-6 border-b border-[#8993A6]/15">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#59BFFF]" aria-hidden="true" />
                  <span className="text-xs font-mono text-[#F1F4FA] font-bold">
                    VESSEL MODEL: OS-V APEX
                  </span>
                </div>
                <Badge variant="neutral">PROPULSION: METHALOX</Badge>
              </div>

              {/* Schematic Silhouette Graphic */}
              <div className="py-12 flex items-center justify-center relative">
                <div className="w-full max-w-md aspect-[16/9] border border-dashed border-[#59BFFF]/40 rounded-xl flex items-center justify-center relative p-6 bg-[#070A12]/60">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <Maximize2 className="w-8 h-8 text-[#59BFFF] animate-pulse" aria-hidden="true" />
                    <span className="text-sm font-display font-semibold text-[#F1F4FA]">
                      STARLINER APEX SCHEMATIC
                    </span>
                    <span className="text-xs font-mono text-[#8993A6]">
                      LIFTING BODY COMPOSITE AIRFRAME
                    </span>
                  </div>

                  {/* Hotspot callouts */}
                  <div className="absolute top-4 left-4 text-[10px] font-mono text-[#59BFFF] bg-[#070A12] px-2 py-1 rounded border border-[#59BFFF]/30">
                    ION RCS QUADS [FWD]
                  </div>
                  <div className="absolute bottom-4 right-4 text-[10px] font-mono text-[#59BFFF] bg-[#070A12] px-2 py-1 rounded border border-[#59BFFF]/30">
                    DUAL AEROSPIKE ENGINES
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-[#8993A6]/15 text-xs font-mono text-[#8993A6]">
                <span>AVIONICS: TRIPLE REDUNDANT QUAD-CORE</span>
                <span className="text-[#2EE59D]">ABORT CAPACITY: ALL-FLIGHT</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 05: LIVE MISSION CONTROL (Aerospace Telemetry Preview)
          ========================================================================= */}
      <section data-reveal="scroll" className="py-24 px-6 lg:px-8 bg-[#0B0E17]/80 border-t border-[#8993A6]/15">
        <div className="max-w-7xl mx-auto w-full text-left">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                <Badge variant="nominal" showPulse>
                  ACTIVE FLIGHT RADAR
                </Badge>
                <span className="text-xs font-mono text-[#FFB347]">
                  FICTIONAL DEMONSTRATION TELEMETRY
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#F1F4FA]">
                MISSION CONTROL LIVE.
              </h2>
            </div>
            <Link to="/mission-control">
              <Button variant="secondary" rightIcon={<Radio className="w-4 h-4 text-[#2EE59D]" />}>
                Launch Full Radar Console
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[#8993A6]">EXPEDITION 09</span>
                <Badge variant="nominal">IN ORBIT</Badge>
              </div>
              <p className="text-2xl font-bold font-display text-[#F1F4FA] mb-1">
                408.2 KM
              </p>
              <span className="text-xs font-mono text-[#59BFFF] block mb-4">CURRENT ALTITUDE</span>
              <div className="text-xs font-mono text-[#8993A6] pt-4 border-t border-[#8993A6]/15 flex justify-between">
                <span>INCLINATION</span>
                <span className="text-[#F1F4FA]">51.64°</span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[#8993A6]">LIFE SUPPORT (ECLSS)</span>
                <Badge variant="nominal">NOMINAL</Badge>
              </div>
              <p className="text-2xl font-bold font-display text-[#F1F4FA] mb-1">
                99.8% O₂
              </p>
              <span className="text-xs font-mono text-[#2EE59D] block mb-4">PRESSURE: 101.3 KPA</span>
              <div className="text-xs font-mono text-[#8993A6] pt-4 border-t border-[#8993A6]/15 flex justify-between">
                <span>CABIN TEMP</span>
                <span className="text-[#F1F4FA]">21.4° C</span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[#8993A6]">NEXT DEPARTURE</span>
                <Badge variant="orbital">COUNTDOWN</Badge>
              </div>
              <p className="text-2xl font-bold font-display text-[#59BFFF] mb-1">
                T-47:18:22
              </p>
              <span className="text-xs font-mono text-[#8993A6] block mb-4">PAD 39C • CAPE CANAVERAL</span>
              <div className="text-xs font-mono text-[#8993A6] pt-4 border-t border-[#8993A6]/15 flex justify-between">
                <span>WEATHER CONDS</span>
                <span className="text-[#2EE59D]">95% GO</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 06: FINAL HIGH-TENSION CTA
          ========================================================================= */}
      <section data-reveal="scroll" className="py-28 px-6 lg:px-8 max-w-7xl mx-auto w-full text-center relative overflow-hidden">
        <div
          className="absolute inset-0 bg-radial from-[#59BFFF]/10 via-transparent to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center gap-6">
          <Badge variant="orbital" showPulse>
            RESERVATIONS OPEN FOR 2027-2028
          </Badge>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-[#F1F4FA] tracking-tight leading-tight break-words">
            YOUR NEXT CHAPTER HAS NO BORDERS.
          </h2>

          <p className="text-base sm:text-lg text-[#8993A6] max-w-xl leading-relaxed">
            Reserve your seat on the next orbital expedition. Step into the black and see our world as few ever will.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link to="/booking">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Reserve Your Flight
              </Button>
            </Link>
            <Link to="/destinations">
              <Button variant="secondary" size="lg">
                View All Destinations
              </Button>
            </Link>
          </div>

          <p className="text-xs font-mono text-[#8993A6]/60 mt-4">
            All orbital missions require accredited cosmonaut readiness certification provided at Spaceport Florida.
          </p>
        </div>
      </section>
      </div>
    </PageWrapper>
  );
};
