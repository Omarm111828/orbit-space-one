import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Radio, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[var(--semantic-surface-canvas)] border-t border-[var(--semantic-border-subtle)] pt-16 pb-12 text-[var(--semantic-text-secondary)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 pb-12 border-b border-[var(--semantic-border-subtle)]">
          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="relative w-7 h-7 rounded-full border border-[var(--semantic-border-active)] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[var(--semantic-text-primary)]" />
              </div>
              <span className="text-xl font-bold font-display tracking-widest text-[var(--semantic-text-primary)]">
                ORBIT
              </span>
            </Link>
            <p className="text-sm text-[var(--semantic-text-secondary)] max-w-sm leading-relaxed">
              Pioneering private human spaceflight with purpose, precision, and unforgettable perspectives on our living planet.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--semantic-text-accent)] mt-1">
              <Compass className="w-4 h-4 text-[var(--semantic-text-accent)]" aria-hidden="true" />
              <span>SPACEPORT LAT: 28.5721° N, LON: 80.6480° W</span>
            </div>
          </div>

          {/* Expeditions Column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--semantic-text-primary)] font-display">
              Expeditions
            </span>
            <Link to="/destinations" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Earth Orbit
            </Link>
            <Link to="/destinations" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Lunar Gateway
            </Link>
            <Link to="/destinations" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Mars Odyssey
            </Link>
            <Link to="/destinations" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Saturn Concept
            </Link>
          </div>

          {/* Architecture Column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--semantic-text-primary)] font-display">
              Fleet & Technology
            </span>
            <Link to="/spacecraft" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Starliner Apex
            </Link>
            <Link to="/spacecraft" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Aerospike Propulsion
            </Link>
            <Link to="/experience" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Cosmonaut Academy
            </Link>
            <Link to="/mission-control" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Live Telemetry
            </Link>
          </div>

          {/* Reservations Column */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--semantic-text-primary)] font-display">
              Flight Operations
            </span>
            <Link to="/booking" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors flex items-center gap-1">
              <span>Flight Reservations</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--semantic-text-accent)]" />
            </Link>
            <Link to="/mission-control" className="text-sm hover:text-[var(--semantic-text-accent)] transition-colors">
              Mission Schedule
            </Link>
            <span className="text-xs font-mono text-[var(--semantic-status-nominal-fg)] flex items-center gap-1.5 mt-2">
              <Radio className="w-3.5 h-3.5 text-[var(--semantic-status-nominal-fg)]" aria-hidden="true" />
              <span>ORBIT NETWORK ONLINE</span>
            </span>
          </div>
        </div>

        {/* Bottom Bar & Legal Disclaimer */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-[var(--semantic-text-secondary)] font-mono">
          <div className="flex flex-col gap-1">
            <p>&copy; {new Date().getFullYear()} ORBIT Commercial Aerospace Inc. All rights reserved.</p>
            <p className="text-[11px] text-[var(--semantic-text-secondary)]">
              Notice: ORBIT is a fictional luxury commercial space tourism concept. All flight profiles, spacecraft telemetry, and pricing are demonstration simulations.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-sans">
            <span className="hover:text-[var(--semantic-text-primary)] cursor-pointer transition-colors">Privacy Protocol</span>
            <span className="hover:text-[var(--semantic-text-primary)] cursor-pointer transition-colors">Safety Standards</span>
            <span className="hover:text-[var(--semantic-text-primary)] cursor-pointer transition-colors">Terms of Transit</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
