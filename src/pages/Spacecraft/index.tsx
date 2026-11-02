import React, { useState } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Maximize2,
  AlertCircle,
} from 'lucide-react';

export const SpacecraftPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('propulsion');

  const specTabs = [
    {
      id: 'propulsion',
      label: 'Propulsion & RCS',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <Card className="p-6">
            <span className="text-xs font-mono text-[#59BFFF] block mb-1">PRIMARY ENGINES</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Dual Vacuum Aerospikes</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Advanced toroidal aerospike nozzles burning liquid methane and liquid oxygen (Methalox). Altitude-compensating bell architecture optimizes efficiency from sea level to hard vacuum.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">SPECIFIC IMPULSE</span>
                <span className="text-[#F1F4FA] font-bold">382 SECONDS</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">VACUUM THRUST</span>
                <span className="text-[#59BFFF] font-bold">1,200 KN</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-mono text-[#2EE59D] block mb-1">ATTITUDE CONTROL</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Cyan Ion RCS Clusters</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Twelve pulse-width modulated cold-gas and krypton ion thrusters distributed across forward and aft nacelles deliver ultra-precise millimeter dockings and rotational holding.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">RCS RESPONSE</span>
                <span className="text-[#F1F4FA] font-bold">15 MILLISECONDS</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">PROPELLANT MARGIN</span>
                <span className="text-[#2EE59D] font-bold">+28% DELTA-V</span>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'cabin',
      label: 'Cabin & Interior',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <Card className="p-6">
            <span className="text-xs font-mono text-[#59BFFF] block mb-1">SUITE ARCHITECTURE</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">6 Private Cocoon Pods</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Each passenger enjoys an acoustically isolated suite equipped with motorized memory-foam carbon recliners, personal touchscreen telemetry consoles, and private atmospheric airflow.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">USABLE VOLUME</span>
                <span className="text-[#F1F4FA] font-bold">240 M³ TOTAL</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">SOUND ISOLATION</span>
                <span className="text-[#59BFFF] font-bold">-32 DB DAMPING</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-mono text-[#947CFF] block mb-1">OBSERVATION DOME</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Panoramic Fused Silica Cupola</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Seven multi-layer crystalline silica viewports coated with anti-radiation gold vapor film provide distortion-free 360-degree panoramas of the orbital horizon.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">GLASS THICKNESS</span>
                <span className="text-[#F1F4FA] font-bold">64 MM TRIPLE PANE</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">UV/IR REJECTION</span>
                <span className="text-[#947CFF] font-bold">99.98% BLOCKED</span>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'eclss',
      label: 'Life Support (ECLSS)',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <Card className="p-6">
            <span className="text-xs font-mono text-[#2EE59D] block mb-1">ATMOSPHERIC CONTROL</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Closed-Loop Oxygen Recycling</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Dual catalytic Sabatier reactors and amine scrubbers continuously regenerate breathable air, maintaining a terrestrial 101.3 kPa nitrogen-oxygen mix with zero particulate contamination.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">O2 RECOVERY</span>
                <span className="text-[#2EE59D] font-bold">98.5% NOMINAL</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">CO2 CONCENTRATION</span>
                <span className="text-[#F1F4FA] font-bold">&lt; 0.25% TRACE</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-mono text-[#59BFFF] block mb-1">THERMAL MANAGEMENT</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Radiator Loop Heat Sinks</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Ammonia-water dual fluid loops vent cabin waste heat into fold-out dorsal radiative panels during daylight passes, radiating heat directly into deep space.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">HEAT CAPACITY</span>
                <span className="text-[#F1F4FA] font-bold">24 KW REJECTION</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">CABIN SETPOINT</span>
                <span className="text-[#59BFFF] font-bold">21.5° C STEADY</span>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'safety',
      label: 'Safety & Abort',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <Card className="p-6">
            <span className="text-xs font-mono text-[#FF5C5C] block mb-1">LAUNCH ESCAPE</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Full-Envelope SuperDraco Abort</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Integrated solid-rocket abort motors can pull the pressurized cabin clear of the booster from the launchpad up through orbital cutoff in under 1.2 seconds.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">ABORT VELOCITY</span>
                <span className="text-[#FF5C5C] font-bold">0 TO 160 KM/H &lt; 1.2S</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">ENVELOPE</span>
                <span className="text-[#2EE59D] font-bold">PAD TO ORBIT (100%)</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <span className="text-xs font-mono text-[#FFB347] block mb-1">TRIPLE REDUNDANCY</span>
            <h3 className="text-lg font-bold font-display text-[#F1F4FA] mb-2">Triple-Modular Redundant Flight Computers</h3>
            <p className="text-xs text-[#8993A6] leading-relaxed mb-4">
              Three radiation-hardened independent flight avionics channels execute real-time 2-out-of-3 voting for navigation, thruster firing, and atmospheric re-entry angle calculation.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[#8993A6]/15">
              <div>
                <span className="text-[#8993A6] block">FAULT TOLERANCE</span>
                <span className="text-[#2EE59D] font-bold">TWO FAULTS TOLERANT</span>
              </div>
              <div>
                <span className="text-[#8993A6] block">MANUAL OVERRIDE</span>
                <span className="text-[#FFB347] font-bold">DUAL PILOT STICKS</span>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <PageWrapper
      title="Spacecraft and Fleet | ORBIT"
      description="Engineering specifications for the ORBIT Starliner Apex orbital cruiser."
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-left">
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
            <Badge variant="nominal" showPulse>
              AEROSPACE ARCHITECTURE
            </Badge>
            <span className="text-xs font-mono text-[#FFB347]">
              FICTIONAL CONCEPT SPECIFICATIONS
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-[#F1F4FA] tracking-tight break-words">
            ORBIT STARLINER APEX
          </h1>
          <p className="text-sm sm:text-base text-[#8993A6] max-w-2xl mt-3 leading-relaxed">
            Model OS-V Apex. Two-stage reusable lifting-body spacecraft engineered for civilian luxury and trans-atmospheric performance.
          </p>
        </div>

        {/* Disclaimer Callout */}
        <div className="mb-12 p-4 rounded-xl bg-[#59BFFF]/10 border border-[#59BFFF]/25 flex items-center gap-3 text-xs text-[#59BFFF]">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p>
            NOTICE: All aerospace engineering specifications, engine cycles, and performance metrics are demonstration concepts. The Starliner Apex is a fictional space vehicle.
          </p>
        </div>

        {/* Master Vehicle Blueprint Showcase */}
        <Card className="p-8 sm:p-12 mb-16 bg-gradient-to-br from-[#101A2E] to-[#070A12] border-[#59BFFF]/35 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#8993A6]/15">
            <div>
              <span className="text-xs font-mono text-[#8993A6] uppercase tracking-wider block">
                FLAGSHIP AIRFRAME
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#F1F4FA]">
                OS-V APEX AEROSPACE CRUISER
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="orbital">CARBON COMPOSITE</Badge>
              <Badge variant="nominal">MACH 25 CAPABLE</Badge>
            </div>
          </div>

          {/* Blueprint Graphic Presentation */}
          <div className="my-10 p-6 sm:p-10 border border-dashed border-[#59BFFF]/30 rounded-2xl bg-[#070A12]/85 relative flex flex-col items-center justify-center min-h-[320px]">
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 50%, rgba(89,191,255,0.4) 0%, transparent 80%), repeating-linear-gradient(45deg, transparent, transparent 19px, rgba(137,147,166,0.1) 20px)',
              }}
            />

            <Maximize2 className="w-12 h-12 text-[#59BFFF] mb-4 animate-pulse" />
            <h3 className="text-lg sm:text-xl font-bold font-display text-[#F1F4FA] tracking-wide">
              DELTA-LIFTING BODY FUSELAGE
            </h3>
            <p className="text-xs font-mono text-[#8993A6] mt-2 max-w-md text-center">
              Aerodynamic cranked-arrow winglets | Carbon-silica thermal tiles | Dual methalox vacuum aerospikes
            </p>

            {/* Dimensional Tags */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs font-mono">
              <span className="px-3 py-1 rounded-full bg-[#101A2E] border border-[#8993A6]/20 text-[#F1F4FA]">
                LENGTH: 42.4 M
              </span>
              <span className="px-3 py-1 rounded-full bg-[#101A2E] border border-[#8993A6]/20 text-[#F1F4FA]">
                SPAN: 14.8 M
              </span>
              <span className="px-3 py-1 rounded-full bg-[#101A2E] border border-[#8993A6]/20 text-[#59BFFF]">
                DRY MASS: 38,500 KG
              </span>
              <span className="px-3 py-1 rounded-full bg-[#101A2E] border border-[#8993A6]/20 text-[#2EE59D]">
                GLIDE RATIO: 4.2:1
              </span>
            </div>
          </div>

          {/* Key Stat Blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs font-mono">
            <div>
              <span className="text-[#8993A6] block uppercase">Cruise Velocity</span>
              <span className="text-base font-bold text-[#F1F4FA]">27,600 KM/H</span>
            </div>
            <div>
              <span className="text-[#8993A6] block uppercase">Peak G-Force</span>
              <span className="text-base font-bold text-[#59BFFF]">3.2 G (ASCENT)</span>
            </div>
            <div>
              <span className="text-[#8993A6] block uppercase">Cabin Pressure</span>
              <span className="text-base font-bold text-[#2EE59D]">101.3 KPA (1.0 ATM)</span>
            </div>
            <div>
              <span className="text-[#8993A6] block uppercase">Service Lifetime</span>
              <span className="text-base font-bold text-[#F1F4FA]">100 MISSIONS</span>
            </div>
          </div>
        </Card>

        {/* Interactive Specification Tabs Section */}
        <div className="mb-16">
          <div className="mb-6">
            <h2 className="text-2xl font-bold font-display text-[#F1F4FA]">
              Subsystem Specifications
            </h2>
            <p className="text-xs sm:text-sm text-[#8993A6] mt-1">
              Select a system domain to review technical architectures and safety redundancies.
            </p>
          </div>

          <Tabs tabs={specTabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {/* Booking CTA Footer */}
        <div className="p-8 sm:p-10 rounded-2xl bg-[#101A2E]/60 border border-[#8993A6]/20 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold font-display text-[#F1F4FA] mb-1">
              Experience the Apex in Orbit
            </h2>
            <p className="text-xs sm:text-sm text-[#8993A6]">
              Private six-suite charters and individual observatory bookings are available.
            </p>
          </div>
          <Link to="/booking">
            <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Configure Your Suite
            </Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
};
