import React, { useState, useEffect } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import {
  Radio,
  Activity,
  Clock,
  ShieldCheck,
  AlertCircle,
  Satellite,
  Gauge,
  Thermometer,
  Wind,
  Wifi,
} from 'lucide-react';

export const MissionControlPage: React.FC = () => {
  const [utcTime, setUtcTime] = useState<string>('');
  const [simulatedAltitude, setSimulatedAltitude] = useState<number>(408.24);
  const [simulatedSpeed, setSimulatedSpeed] = useState<number>(27612);

  // Live UTC Clock & Micro Telemetry Fluctuation Simulation
  useEffect(() => {
    const updateMetrics = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));

      // Micro realistic orbital fluctuations
      setSimulatedAltitude((prev) => +(prev + (Math.random() * 0.08 - 0.04)).toFixed(2));
      setSimulatedSpeed((prev) => Math.round(prev + (Math.random() * 4 - 2)));
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 1000);
    return () => clearInterval(interval);
  }, []);

  const groundStations = [
    { name: 'Cape Canaveral', location: 'Florida, USA', status: 'AOS (Acquisition of Signal)', signal: '99.4%' },
    { name: 'Madrid Tracking Node', location: 'Robledo, Spain', status: 'STANDBY NEXT PASS', signal: '98.1%' },
    { name: 'Goldstone Deep Space', location: 'California, USA', status: 'ACTIVE RELAY', signal: '99.8%' },
    { name: 'Canberra Ground Station', location: 'Tidbinbilla, AUS', status: 'LOS (Loss of Signal)', signal: 'Offline' },
  ];

  const subsystemHealth = [
    { system: 'Life Support (ECLSS)', metric: 'Cabin O2: 20.9% | N2: 78.1%', status: 'NOMINAL', icon: Wind, color: 'text-[#2EE59D]' },
    { system: 'Thermal Regulation', metric: 'Loop A: 21.4° C | Loop B: 21.6° C', status: 'NOMINAL', icon: Thermometer, color: 'text-[#2EE59D]' },
    { system: 'Reaction Control (RCS)', metric: 'Propellant Residual: 84.2%', status: 'OPTIMAL', icon: Gauge, color: 'text-[#59BFFF]' },
    { system: 'Avionics Triple Bus', metric: 'Voting Delta: 0.00ms (Sync)', status: 'LOCKED', icon: Activity, color: 'text-[#2EE59D]' },
    { system: 'Quantum Laser Uplink', metric: 'Data Rate: 4.8 Gbps Symmetrical', status: 'TRANSMITTING', icon: Wifi, color: 'text-[#59BFFF]' },
    { system: 'Power Architecture', metric: 'Solar Array Output: 18.4 kW', status: 'FULL SUNLIGHT', icon: ShieldCheck, color: 'text-[#FFB347]' },
  ];

  return (
    <PageWrapper
      title="Mission Control | ORBIT"
      description="Live fictional aerospace mission telemetry and orbital radar console."
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-left">
        {/* Top Header & Telemetry Mode Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
              <Badge variant="nominal" showPulse>
                TELEMETRY NETWORK ACTIVE
              </Badge>
              <span className="text-xs font-mono text-[#FFB347] font-semibold">
                SIMULATED DEMONSTRATION DATA
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-[#F1F4FA] tracking-tight break-words">
              MISSION CONTROL RADAR
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs font-mono p-3 bg-[#101A2E]/80 border border-[#8993A6]/20 rounded-xl">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#59BFFF]" />
              <span className="text-[#8993A6]">SYSTEM UTC:</span>
              <span className="text-[#F1F4FA] font-bold">{utcTime || 'SYNCHRONIZING...'}</span>
            </div>
            <div className="hidden sm:block text-[#8993A6]">|</div>
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#2EE59D] animate-pulse" />
              <span className="text-[#2EE59D]">ORBIT-LINK V4 NOMINAL</span>
            </div>
          </div>
        </div>

        {/* Mandatory Fictional Notice Banner */}
        <div className="mb-10 p-4 rounded-xl bg-[#FFB347]/10 border border-[#FFB347]/30 flex items-start sm:items-center gap-3 text-xs text-[#FFB347]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="leading-relaxed">
            MANDATORY NOTICE: All telemetry streams, flight paths, orbital vectors, and subsystem percentages displayed on this interface are fictional demonstration metrics created for the ORBIT luxury commercial space tourism experience.
          </p>
        </div>

        {/* Primary Telemetry Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <Card className="p-5">
            <span className="text-[11px] font-mono text-[#8993A6] block uppercase mb-1">
              Active Mission
            </span>
            <p className="text-xl sm:text-2xl font-bold font-display text-[#F1F4FA]">
              EXPEDITION 09
            </p>
            <span className="text-xs font-mono text-[#2EE59D] mt-2 block">
              PHASE: ORBITAL CRUISE
            </span>
          </Card>

          <Card className="p-5">
            <span className="text-[11px] font-mono text-[#8993A6] block uppercase mb-1">
              Live Altitude
            </span>
            <p className="text-xl sm:text-2xl font-bold font-display text-[#59BFFF]">
              {simulatedAltitude} KM
            </p>
            <span className="text-xs font-mono text-[#8993A6] mt-2 block">
              APOGEE: 421.2 KM
            </span>
          </Card>

          <Card className="p-5">
            <span className="text-[11px] font-mono text-[#8993A6] block uppercase mb-1">
              Ground Velocity
            </span>
            <p className="text-xl sm:text-2xl font-bold font-display text-[#F1F4FA]">
              {simulatedSpeed.toLocaleString()} KM/H
            </p>
            <span className="text-xs font-mono text-[#59BFFF] mt-2 block">
              7.67 KM/S (MACH 25.1)
            </span>
          </Card>

          <Card className="p-5">
            <span className="text-[11px] font-mono text-[#8993A6] block uppercase mb-1">
              Orbital Inclination
            </span>
            <p className="text-xl sm:text-2xl font-bold font-display text-[#F1F4FA]">
              51.64°
            </p>
            <span className="text-xs font-mono text-[#8993A6] mt-2 block">
              PERIOD: 92.8 MINUTES
            </span>
          </Card>
        </div>

        {/* Orbital Trajectory Radar Ground Track Map */}
        <Card className="p-6 sm:p-8 mb-10 bg-gradient-to-br from-[#101A2E] to-[#070A12] border-[#59BFFF]/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#8993A6]/15 mb-6">
            <div className="flex items-center gap-2">
              <Satellite className="w-5 h-5 text-[#59BFFF]" />
              <h2 className="text-base sm:text-lg font-bold font-display text-[#F1F4FA]">
                ORBITAL GROUND TRACK VISUALIZER (SIMULATED)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-[#8993A6]">LAT: +34.22° | LON: -42.81°</span>
              <Badge variant="nominal">GROUND FOOTPRINT: 2,400 KM</Badge>
            </div>
          </div>

          {/* SVG World Map Coordinate Grid & Orbital Track */}
          <div className="relative w-full aspect-[21/9] min-h-[260px] bg-[#070A12]/90 border border-[#8993A6]/20 rounded-xl overflow-hidden flex items-center justify-center p-4">
            <svg
              className="absolute inset-0 w-full h-full opacity-35"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1000 450"
            >
              {/* Latitude and Longitude Grid Lines */}
              <defs>
                <pattern id="grid" width="100" height="75" patternUnits="userSpaceOnUse">
                  <path d="M 100 0 L 0 0 0 75" fill="none" stroke="rgba(137, 147, 166, 0.2)" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="1000" height="450" fill="url(#grid)" />

              {/* Equator & Prime Meridian */}
              <line x1="0" y1="225" x2="1000" y2="225" stroke="rgba(89, 191, 255, 0.4)" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="500" y1="0" x2="500" y2="450" stroke="rgba(89, 191, 255, 0.4)" strokeWidth="1" strokeDasharray="4 4" />

              {/* Continental landmass silhouettes stylized */}
              <path
                d="M 180 120 Q 220 100 300 130 T 320 220 Q 280 260 250 320 T 180 280 Z"
                fill="none"
                stroke="rgba(137, 147, 166, 0.4)"
                strokeWidth="1.2"
              />
              <path
                d="M 480 110 Q 560 90 620 140 T 580 260 Q 520 320 490 280 Z"
                fill="none"
                stroke="rgba(137, 147, 166, 0.4)"
                strokeWidth="1.2"
              />
              <path
                d="M 700 120 Q 820 100 880 160 T 820 260 Q 750 280 720 240 Z"
                fill="none"
                stroke="rgba(137, 147, 166, 0.4)"
                strokeWidth="1.2"
              />

              {/* Sine Orbital Ground Track Wave */}
              <path
                d="M 0 260 Q 250 80 500 260 T 1000 260"
                fill="none"
                stroke="#59BFFF"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* Starliner Position Dot */}
              <circle cx="420" cy="210" r="6" fill="#59BFFF" className="animate-ping" />
              <circle cx="420" cy="210" r="4" fill="#F1F4FA" />
            </svg>

            {/* Orbit Marker Callout Card */}
            <div className="absolute top-4 left-4 p-3 bg-[#101A2E]/90 border border-[#59BFFF]/40 rounded-lg text-xs font-mono text-[#F1F4FA] backdrop-blur-md">
              <span className="text-[#59BFFF] block font-bold">OS-V APEX (EXP-09)</span>
              <span className="text-[#8993A6] text-[10px]">NEXT SUNRISE: T-28 MINS</span>
            </div>
          </div>
        </Card>

        {/* Subsystems & Ground Stations Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Subsystems Telemetry Grid (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="text-xl font-bold font-display text-[#F1F4FA] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#59BFFF]" />
              <span>Spacecraft Subsystem Diagnostics</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subsystemHealth.map((sub, idx) => {
                const IconComponent = sub.icon;
                return (
                  <Card key={idx} className="p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <IconComponent className="w-4 h-4 text-[#59BFFF]" />
                        <span className={`text-[10px] font-mono font-bold ${sub.color}`}>
                          {sub.status}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold font-display text-[#F1F4FA] mb-1">
                        {sub.system}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-[#8993A6] mt-2 pt-2 border-t border-[#8993A6]/10 block">
                      {sub.metric}
                    </span>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Deep Space Tracking Stations (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="text-xl font-bold font-display text-[#F1F4FA] flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#59BFFF]" />
              <span>Ground Station Network</span>
            </h2>

            <div className="flex flex-col gap-3">
              {groundStations.map((station, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#101A2E]/60 border border-[#8993A6]/20 flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-display text-[#F1F4FA]">
                      {station.name}
                    </span>
                    <span className="text-xs text-[#8993A6]">{station.location}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-[#59BFFF] block">
                      {station.status}
                    </span>
                    <span className="text-[10px] font-mono text-[#8993A6]">
                      SIGNAL: {station.signal}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Link to Reservations */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#101A2E]/50 border border-[#8993A6]/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold font-display text-[#F1F4FA]">
              Follow Active Expeditions
            </h2>
            <p className="text-xs text-[#8993A6]">
              All civilian passenger families receive personal encrypted mission telemetry links during flights.
            </p>
          </div>
          <Link to="/booking">
            <Button variant="primary" size="md">
              Inquire Flight Seat
            </Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
};
