import React, { useState } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';

export const ExperiencePage: React.FC = () => {
  const [activeChapter, setActiveChapter] = useState(0);

  const chapters = [
    {
      id: '01',
      title: 'Cosmonaut Academy',
      tagline: 'PRE-FLIGHT PHYSIOLOGICAL ACCLIMATION',
      location: 'Spaceport Florida | Titusville Campus',
      duration: '4 Days Prior to Launch',
      summary:
        'Your voyage begins on Earth. In our dedicated astronaut center, guests undergo custom high-G centrifuge training, parabolic zero-gravity flights, and emergency ingress simulations alongside licensed commander pilots.',
      pillars: [
        { label: 'Centrifuge Acclimation', desc: 'Graduated exposure to 3.5 G acceleration forces simulating ascent and reentry profiles.' },
        { label: 'Spacesuit Tailoring', desc: 'Custom laser-scanned intravehicular pressurized flight suit with integrated biometric monitoring.' },
        { label: 'Virtual Mission Simulations', desc: 'Full-cockpit telemetry drills and emergency abort procedures in high-fidelity mockups.' },
      ],
      sensoryQuote: 'The centrifuge spins down, the visor opens, and you realize: your body is ready for space.',
    },
    {
      id: '02',
      title: 'The Vertical Ascent',
      tagline: 'PROPULSION IGNITION THROUGH MAX-Q',
      location: 'Launch Complex 39C | Cape Canaveral',
      duration: '8.5 Minutes from T-0',
      summary:
        'Strap into your contoured carbon recliner. At T-0, dual vacuum-optimized methalox aerospikes ignite with 1.2 million pounds of thrust. The Starliner Apex punches through cloud decks, passing through Max-Q at 12 kilometers altitude before silent cutoff into orbit.',
      pillars: [
        { label: 'T-Minus 10 Seconds', desc: 'Sound suppression deluge activates as engines achieve 100% nominal chamber pressure.' },
        { label: 'Mach 3 Breakout', desc: 'Atmospheric drag falls off as the blue sky transforms into absolute cosmic blackness.' },
        { label: 'Main Engine Cutoff (MECO)', desc: 'The roar vanishes instantly. Seat harnesses slacken as true weightlessness begins.' },
      ],
      sensoryQuote: 'The roar of the engines fades into the most absolute silence human ears can experience.',
    },
    {
      id: '03',
      title: 'Weightless Freedom',
      tagline: 'MICROGRAVITY ORIENTATION AND DINING',
      location: 'Low-Earth Orbit | 420km Apogee',
      duration: 'Day 01 to Day 03',
      summary:
        'Release your five-point harness and float effortlessly into the central cabin. Learn to navigate through zero resistance while enjoying spherical molecular dining, zero-g espresso, and personalized fluid hydration.',
      pillars: [
        { label: 'Three-Dimensional Movement', desc: 'Intuitive microgravity locomotion guided by acoustic handrails and magnetic anchors.' },
        { label: 'Molecular Culinary Arts', desc: 'Surface-tension culinary creations and freeze-dried delicacies crafted by three-star chefs.' },
        { label: 'Fluid Dynamics Demonstration', desc: 'Witness water form perfect floating crystal spheres and dance under surface tension.' },
      ],
      sensoryQuote: 'You push off with the tip of one finger and travel forty feet across the cabin without a sound.',
    },
    {
      id: '04',
      title: 'The Overview Sanctuary',
      tagline: 'PANORAMIC CUPOLA AND THE OVERVIEW EFFECT',
      location: 'Observation Deck | 360-Degree Vista',
      duration: 'Day 03 to Day 06',
      summary:
        'Step onto the observation platform. Beneath the 4-meter fused-silica cupola, Earth curves without political boundaries. Witness sixteen sunrises every day, watch lightning storms flash across the Amazon, and see the thin blue veil of our atmosphere.',
      pillars: [
        { label: 'The Overview Effect', desc: 'A profound shift in perspective experienced when seeing Earth floating in the void.' },
        { label: 'Orbital Astrophotography', desc: 'Calibrated medium-format sensors capture deep nebulae and aurora borealis ribbons.' },
        { label: 'Private Cocoon Staterooms', desc: 'Acoustically isolated sleeping alcoves with personal observation ports and ambient starlight.' },
      ],
      sensoryQuote: 'You do not see countries. You do not see divides. You see one living, glowing marble suspended in the dark.',
    },
    {
      id: '05',
      title: 'The Atmospheric Return',
      tagline: 'PRECISION DE-ORBIT AND SPLASHDOWN',
      location: 'Atlantic Recovery Corridor',
      duration: '35 Minutes from De-Orbit Burn',
      summary:
        'The Starliner Apex fires retro-thrusters to drop perigee into upper atmosphere. Carbon-silicon thermal tiles dissipate peak temperatures of 1,650 degrees Celsius, followed by supersonic drogue parachutes and smooth oceanic recovery.',
      pillars: [
        { label: 'De-Orbit Retro Burn', desc: 'A 240 m/s deceleration burn slows the craft into its targeted atmospheric corridor.' },
        { label: 'Plasma Ionization Glow', desc: 'Glowing ionized air envelops the windshield as aerodynamic drag decelerates the craft.' },
        { label: 'Oceanic Recovery Vessel', desc: 'Gentle splashdown and swift retrieval by our dedicated aerospace recovery fleet.' },
      ],
      sensoryQuote: 'You touch the ocean surface, breathe terrestrial air once more, and realize you are forever changed.',
    },
  ];

  const current = chapters[activeChapter];

  return (
    <PageWrapper
      title="The Experience | ORBIT"
      description="The human journey beyond Earth. Five chapters from terrestrial preparation to orbital homecoming."
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-left">
        {/* Page Header */}
        <div className="mb-12">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
            <Badge variant="orbital" showPulse>
              THE HUMAN FLIGHT ARCHITECTURE
            </Badge>
            <span className="text-xs font-mono text-[#FFB347]">
              EDITORIAL FLIGHT CHRONICLE
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-[#F1F4FA] tracking-tight break-words">
            THE PASSENGER EXPERIENCE
          </h1>
          <p className="text-sm sm:text-base text-[#8993A6] max-w-2xl mt-3 leading-relaxed">
            Five deliberate chapters from physical preparation in Florida to weightless sanctuary above the atmosphere.
          </p>
        </div>

        {/* Chapter Navigation Selector */}
        <div className="flex overflow-x-auto gap-3 pb-4 mb-10 no-scrollbar">
          {chapters.map((ch, idx) => {
            const isSelected = activeChapter === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapter(idx)}
                className={`py-3 px-5 rounded-xl border text-xs sm:text-sm font-semibold font-display uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap flex items-center gap-3 shrink-0 ${
                  isSelected
                    ? 'bg-[var(--semantic-surface-panel)] border-[var(--semantic-border-focus)] text-[var(--semantic-text-accent)] shadow-md ring-1 ring-[var(--semantic-border-focus)]'
                    : 'bg-[var(--semantic-card-bg)] border-[var(--semantic-border-subtle)] text-[var(--semantic-text-secondary)] hover:text-[var(--semantic-text-primary)] hover:border-[var(--semantic-border-active)]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[var(--semantic-text-accent)]' : 'bg-[var(--semantic-text-secondary)]'}`} />
                <span>Chapter {ch.id}: {ch.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Chapter Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-16">
          {/* Narrative Pillar (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#8993A6]">
              <span className="text-[#59BFFF] font-bold">CHAPTER {current.id}</span>
              <span>|</span>
              <span>{current.location}</span>
              <span>|</span>
              <span className="text-[#2EE59D]">{current.duration}</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold font-display text-[#F1F4FA]">
              {current.title}
            </h2>
            <p className="text-xs sm:text-sm font-mono text-[#59BFFF] uppercase tracking-wider -mt-3">
              {current.tagline}
            </p>

            <p className="text-base text-[#8993A6] leading-relaxed">
              {current.summary}
            </p>

            {/* Sensory Quote Box */}
            <div className="p-6 rounded-2xl bg-[#101A2E]/70 border border-[#59BFFF]/25 my-2">
              <p className="text-base sm:text-lg text-[#F1F4FA] italic font-serif leading-relaxed">
                "{current.sensoryQuote}"
              </p>
            </div>

            {/* Three Pillar Cards */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {current.pillars.map((pillar, index) => (
                <div
                  key={index}
                  className="p-4 sm:p-5 rounded-xl bg-[#101A2E]/50 border border-[#8993A6]/20 flex flex-col gap-1 text-left"
                >
                  <span className="text-xs font-mono text-[#59BFFF] font-bold uppercase">
                    {pillar.label}
                  </span>
                  <p className="text-xs sm:text-sm text-[#F1F4FA] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Showcase (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card className="p-8 bg-gradient-to-br from-[#101A2E] to-[#070A12] border-[#59BFFF]/30 flex flex-col gap-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#8993A6]/15">
                <Badge variant="nominal">STAGE VERIFIED</Badge>
                <span className="text-xs font-mono text-[#8993A6]">STAGE: {current.id} / 05</span>
              </div>

              {/* Graphic Graphic Placeholder */}
              <div className="aspect-[4/3] rounded-xl border border-dashed border-[#59BFFF]/30 bg-[#070A12]/80 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at center, rgba(89,191,255,0.4) 0%, transparent 70%)',
                  }}
                />
                <Eye className="w-10 h-10 text-[#59BFFF] mb-3 animate-pulse" />
                <span className="text-base font-bold font-display text-[#F1F4FA]">
                  VISUAL ARCHIVE {current.id}
                </span>
                <span className="text-xs font-mono text-[#8993A6] mt-1 max-w-xs">
                  Cinematic Hasselblad Medium Format Reference Plate
                </span>
              </div>

              {/* Technical Readiness Indicators */}
              <div className="flex flex-col gap-2.5 text-xs font-mono">
                <div className="flex justify-between py-1.5 border-b border-[#8993A6]/10">
                  <span className="text-[#8993A6]">BIOMETRIC READINESS</span>
                  <span className="text-[#2EE59D]">OPTIMAL (100%)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#8993A6]/10">
                  <span className="text-[#8993A6]">CABIN NOISE LEVEL</span>
                  <span className="text-[#F1F4FA]">48 DB (CONVERSATIONAL)</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#8993A6]">SUITE RECLINE ANGLE</span>
                  <span className="text-[#59BFFF]">128° NEUTRAL SPINE</span>
                </div>
              </div>

              <Link to="/booking">
                <Button variant="primary" size="md" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Reserve This Flight Class
                </Button>
              </Link>
            </Card>
          </div>
        </div>

        {/* Global Experience Standards */}
        <div className="p-8 sm:p-10 rounded-2xl bg-[#0B0E17] border border-[#8993A6]/20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <span className="text-xs font-mono text-[#59BFFF] block mb-1">SAFETY RECORD</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Automated Abort System</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed">
              Full envelope launch escape capacity active from pad through orbital insertion.
            </p>
          </div>
          <div>
            <span className="text-xs font-mono text-[#2EE59D] block mb-1">CREW TRAINING</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Dual Veteran Commanders</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed">
              Every ORBIT mission is commanded by two veteran test pilots with over 500 spaceflight hours.
            </p>
          </div>
          <div>
            <span className="text-xs font-mono text-[#947CFF] block mb-1">MEDICAL PRIVACY</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Personal Flight Surgeon</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed">
              Dedicated pre-flight physical readiness oversight and continuous real-time telemetry tracking.
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
