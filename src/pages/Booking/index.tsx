import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Check,
  RotateCcw,
} from 'lucide-react';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialDestination = searchParams.get('destination') || 'earth';

  const [step, setStep] = useState<number>(1);
  const [destination, setDestination] = useState<string>(
    ['earth', 'moon', 'mars', 'saturn'].includes(initialDestination) ? initialDestination : 'earth'
  );
  const [launchWindow, setLaunchWindow] = useState<string>('2027-q2');
  const [passengerCount, setPassengerCount] = useState<string>('2');
  const [packageTier, setPackageTier] = useState<string>('observatory');
  const [suiteAllocation, setSuiteAllocation] = useState<string>('suite-cupola');
  const [trainingTrack, setTrainingTrack] = useState<string>('train-standard');
  const [dietaryProfile, setDietaryProfile] = useState<string>('diet-michelin');
  const [leadName, setLeadName] = useState<string>('');
  const [leadEmail, setLeadEmail] = useState<string>('');
  const [emergencyContact, setEmergencyContact] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmationCode, setConfirmationCode] = useState<string>('');

  useEffect(() => {
    const destParam = searchParams.get('destination');
    if (destParam && ['earth', 'moon', 'mars', 'saturn'].includes(destParam)) {
      setDestination(destParam);
    }
  }, [searchParams]);

  // Destination Options
  const destinationOptions = [
    {
      value: 'earth',
      label: 'Earth Orbit Sanctuary (3 to 7 Days)',
      sublabel: 'Low Earth Orbit (420 km) • 90-min orbital periods • $450,000 USD (Fictional)',
    },
    {
      value: 'moon',
      label: 'The Lunar Gateway (10 Days)',
      sublabel: 'Cislunar Polar Orbit (384,400 km) • Shackleton Crater Flyby • $1,250,000 USD (Fictional)',
    },
    {
      value: 'mars',
      label: 'Mars Odyssey Expedition (180 Days)',
      sublabel: 'Hohmann Transfer Trajectory • Areostationary Orbit • $4,800,000 USD (Fictional)',
    },
    {
      value: 'saturn',
      label: 'Saturn Deep Exploration Horizon (240 Days)',
      sublabel: 'Cassini High-Inclination Profile • Ring Plane Flyby • $7,200,000 USD (Fictional)',
    },
  ];

  // Launch Windows
  const launchWindowOptions = [
    {
      value: '2027-q2',
      label: 'Q2 2027 (April to June 2027)',
      sublabel: 'Pad 39C Cape Canaveral • 4 Slots Available • Prime Orbital Window',
    },
    {
      value: '2027-q3',
      label: 'Q3 2027 (July to September 2027)',
      sublabel: 'Pad 39C Cape Canaveral • 6 Slots Available • High Solar Declination',
    },
    {
      value: '2027-q4',
      label: 'Q4 2027 (October to December 2027)',
      sublabel: 'Pad 39C Cape Canaveral • 2 Slots Available • Twilight Ascent Window',
    },
    {
      value: '2028-q1',
      label: 'Q1 2028 (January to March 2028)',
      sublabel: 'Pad 39C Cape Canaveral • 5 Slots Available • Earth-Moon Resonant Transfer',
    },
    {
      value: '2028-q2',
      label: 'Q2 2028 (April to June 2028)',
      sublabel: 'Pad 39C Cape Canaveral • 3 Slots Available • Optimal Synodic Mars Alignment',
    },
    {
      value: '2028-q3',
      label: 'Q3 2028 (July to September 2028)',
      sublabel: 'Pad 39C Cape Canaveral • 6 Slots Available • Solar Maximum Aurora Profile',
    },
  ];

  // Passenger counts
  const passengerOptions = [
    {
      value: '1',
      label: '1 Explorer (Solo Odyssey)',
      sublabel: 'Dedicated acoustic cocoon alcove & personal flight surgeon monitoring',
    },
    {
      value: '2',
      label: '2 Explorers (Companion Pair)',
      sublabel: 'Adjoining microgravity suites with shared cupola viewing priority',
    },
    {
      value: '3',
      label: '3 Explorers (Expedition Triad)',
      sublabel: 'Tri-suite cluster with coordinated spacewalk simulation access',
    },
    {
      value: '4',
      label: '4 Explorers (Private Consortium)',
      sublabel: 'Four-suite cabin section with dedicated flight director check-ins',
    },
    {
      value: '6',
      label: '6 Explorers (Full Starliner Charter)',
      sublabel: 'Exclusive full-vessel reservation — zero co-passengers & custom inclination',
    },
  ];

  // Suite Accommodation Options
  const suiteOptions = [
    {
      value: 'suite-cupola',
      label: 'Observatory Cupola Suite (Forward Deck)',
      sublabel: 'Direct 360-degree fused-silica viewport • Acoustic isolation cocoon',
    },
    {
      value: 'suite-zenith',
      label: 'Zenith Panoramic Suite (Mid-Deck)',
      sublabel: 'Overhead observation skylight • Active microgravity restraint berth',
    },
    {
      value: 'suite-nadir',
      label: 'Nadir Earth-Observation Suite (Lower Deck)',
      sublabel: 'Downward Earth-facing camera & telescope port • Enhanced sleep bay',
    },
    {
      value: 'suite-companion',
      label: 'Adjoining Dual Stateroom (Port/Starboard)',
      sublabel: 'Interconnected private chambers with shared observation alcove',
    },
    {
      value: 'suite-command',
      label: 'Mission Specialist Suite (Avionics Deck)',
      sublabel: 'Direct telemetry workstation access • Redundant communications link',
    },
  ];

  // Additional Details: Cosmonaut Training Track
  const trainingOptions = [
    {
      value: 'train-standard',
      label: 'Standard Centrifuge & Parabolic Flight (4 Days)',
      sublabel: '4G centrifuge tolerance • High-altitude hypobaric chamber • Microgravity drills',
    },
    {
      value: 'train-advanced',
      label: 'Advanced Orbital EVA Specialist Track (7 Days)',
      sublabel: 'Neutral buoyancy tank spacewalk simulation • Pressurized tether procedures',
    },
    {
      value: 'train-express',
      label: 'Executive Fast-Track Protocol (2 Days)',
      sublabel: 'High-fidelity simulator immersion • Intensive flight safety review',
    },
    {
      value: 'train-deep',
      label: 'Deep-Space Endurance Conditioning (14 Days)',
      sublabel: 'Extended psychological isolation module • Closed-loop ECLSS drill',
    },
  ];

  // Additional Details: Dietary & Metabolic Profile
  const dietaryOptions = [
    {
      value: 'diet-michelin',
      label: 'Chef-Designed Orbital Gastronomy (Standard)',
      sublabel: 'Lyophilized molecular cuisine curated by Michelin-starred culinary partners',
    },
    {
      value: 'diet-plant',
      label: 'Regenerative Plant-Based Bio-Diet',
      sublabel: 'High-protein spirulina, hydroponic microgreens, balanced amino profile',
    },
    {
      value: 'diet-keto',
      label: 'Microgravity Ketogenic Performance',
      sublabel: 'High healthy fats, zero refined carbohydrates for sustained neurological focus',
    },
    {
      value: 'diet-lowsodium',
      label: 'Cardiovascular Fluid-Shift Balance',
      sublabel: 'Reduced sodium formulation engineered to minimize orbital facial edema',
    },
  ];

  // Package Tiers
  const packages = [
    {
      id: 'observatory',
      name: 'Observatory Private Suite',
      priceMultiplier: 1.0,
      description: 'Private cocoon suite, dedicated fused-silica window, personalized chef-designed zero-g dining, and high-G flight training.',
      features: ['Personal acoustic alcove', '360 cupola priority viewing', 'Custom laser-scanned suit', 'Hasselblad orbital photo archive'],
    },
    {
      id: 'companion',
      name: 'Dual Companion Suite',
      priceMultiplier: 0.9,
      description: 'Adjoining microgravity suites with shared observation platform and coordinated spacewalk simulation protocols.',
      features: ['Side-by-side acoustic cocoon', 'Simultaneous cupola observation', 'Dual training program', 'Private astronaut liaison'],
    },
    {
      id: 'charter',
      name: 'Full Starliner Charter',
      priceMultiplier: 0.85,
      description: 'Exclusive reservation of all six suites. Complete vessel privatization with customizable orbital inclination and mission patch.',
      features: ['Exclusive 6-suite cabin', 'Custom orbital inclination', 'Custom mission patch and insignia', 'Dedicated flight director'],
    },
  ];

  // Base Fictional Fares
  const baseFares: Record<string, number> = {
    earth: 450000,
    moon: 1250000,
    mars: 4800000,
    saturn: 7200000,
  };

  const count = parseInt(passengerCount, 10) || 1;
  const currentPackage = packages.find((p) => p.id === packageTier) || packages[0];
  const unitPrice = Math.round((baseFares[destination] || 450000) * currentPackage.priceMultiplier);
  const totalFictionalPrice = unitPrice * count;

  const currentDestinationOption = destinationOptions.find((d) => d.value === destination) || destinationOptions[0];
  const currentLaunchWindowOption = launchWindowOptions.find((w) => w.value === launchWindow) || launchWindowOptions[0];
  const currentPassengerOption = passengerOptions.find((p) => p.value === passengerCount) || passengerOptions[0];
  const currentSuiteOption = suiteOptions.find((s) => s.value === suiteAllocation) || suiteOptions[0];
  const currentTrainingOption = trainingOptions.find((t) => t.value === trainingTrack) || trainingOptions[0];
  const currentDietaryOption = dietaryOptions.find((d) => d.value === dietaryProfile) || dietaryOptions[0];

  // Step Validation
  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 4) {
      if (!leadName.trim()) {
        newErrors.leadName = 'Lead passenger name is required.';
      }
      if (!leadEmail.trim() || !leadEmail.includes('@')) {
        newErrors.leadEmail = 'A valid communication email is required.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step === 5) {
        // Generate random demonstration confirmation code
        const code = `ORB-${destination.toUpperCase().slice(0, 3)}-${Math.floor(10000 + Math.random() * 90000)}`;
        setConfirmationCode(code);
        setStep(6);
      } else {
        setStep((prev) => prev + 1);
      }
      window.scrollTo(0, 100);
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo(0, 100);
  };

  const handleReset = () => {
    setStep(1);
    setConfirmationCode('');
    setLeadName('');
    setLeadEmail('');
    setEmergencyContact('');
  };

  return (
    <PageWrapper
      title="Flight Reservation | ORBIT"
      description="Reserve your private human spaceflight expedition with ORBIT Commercial Aerospace."
    >
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12 text-left">
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
            <Badge variant="orbital" showPulse>
              EXPEDITION RESERVATIONS
            </Badge>
            <span className="text-xs font-mono text-[var(--semantic-status-warning)] font-semibold">
              STEP {step} OF 6 | DEMONSTRATION ENGINE
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-display text-[var(--semantic-text-primary)] tracking-tight break-words">
            CONFIGURE YOUR EXPEDITION
          </h1>
          <p className="text-sm sm:text-base text-[var(--semantic-text-secondary)] mt-2">
            Complete the six parameters below to register your simulated spaceflight dossier.
          </p>
        </div>

        {/* Global Demonstration Notice */}
        <div className="mb-8 p-4 rounded-xl bg-[var(--semantic-action-primary-bg)]/10 border border-[var(--semantic-action-primary-bg)]/30 flex items-start gap-3 text-xs text-[var(--semantic-text-accent)]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            SIMULATION NOTICE: This reservation platform is a demonstration concept for the fictional ORBIT commercial space program. No real-world payment processing occurs and no actual orbital seats are allocated.
          </p>
        </div>

        {/* Screen-reader dynamic step announcement */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {`Step ${step} of 6: ${
            step === 1 ? 'Select Your Destination Trajectory' :
            step === 2 ? 'Select Launch Window' :
            step === 3 ? 'Number of Explorers' :
            step === 4 ? 'Passenger Dossier, Suite Allocation, and Configuration' :
            step === 5 ? 'Expedition Dossier Review' : 'Expedition Dossier Registered'
          }`}
        </div>

        {/* Multi-Step Visual Progress Bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2 text-xs font-mono text-[var(--semantic-text-secondary)]">
            <span>1. DESTINATION</span>
            <span>2. WINDOW</span>
            <span>3. PASSENGERS</span>
            <span>4. SUITE & DETAILS</span>
            <span>5. SUMMARY</span>
            <span>6. CONFIRMATION</span>
          </div>
          <div
            role="progressbar"
            aria-label="Flight reservation step progress"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={6}
            aria-valuetext={`Step ${step} of 6`}
            className="w-full h-1.5 bg-[var(--semantic-surface-elevated)] rounded-full overflow-hidden border border-[var(--semantic-border-subtle)]"
          >
            <div
              className="h-full bg-[var(--semantic-action-primary-bg)] transition-all duration-300"
              style={{ width: `${(step / 6) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Destination Selection */}
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <Card className="p-8">
              <h2 className="text-2xl font-bold font-display text-[var(--semantic-text-primary)] mb-2">
                Select Your Destination Trajectory
              </h2>
              <p className="text-xs sm:text-sm text-[var(--semantic-text-secondary)] mb-6">
                Choose between low-Earth orbit, lunar cislunar transit, deep Martian exploration, or deep Saturn flyby.
              </p>

              <CustomSelect
                label="Target Destination"
                options={destinationOptions}
                value={destination}
                onChange={setDestination}
              />
            </Card>

            <div className="flex justify-end">
              <Button variant="primary" size="lg" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Proceed to Launch Window
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Travel Date & Launch Window */}
        {step === 2 && (
          <div className="flex flex-col gap-6">
            <Card className="p-8">
              <h2 className="text-2xl font-bold font-display text-[var(--semantic-text-primary)] mb-2">
                Select Launch Window
              </h2>
              <p className="text-xs sm:text-sm text-[var(--semantic-text-secondary)] mb-6">
                Orbital departure schedules coordinated with Cape Canaveral Spaceport Florida.
              </p>

              <CustomSelect
                label="Scheduled Launch Window"
                options={launchWindowOptions}
                value={launchWindow}
                onChange={setLaunchWindow}
              />
            </Card>

            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" size="lg" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Proceed to Passenger Count
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Passenger Count */}
        {step === 3 && (
          <div className="flex flex-col gap-6">
            <Card className="p-8">
              <h2 className="text-2xl font-bold font-display text-[var(--semantic-text-primary)] mb-2">
                Number of Explorers
              </h2>
              <p className="text-xs sm:text-sm text-[var(--semantic-text-secondary)] mb-6">
                The Starliner Apex accommodates up to six passengers in private cocoon alcoves.
              </p>

              <CustomSelect
                label="Passenger Allocation"
                options={passengerOptions}
                value={passengerCount}
                onChange={setPassengerCount}
              />
            </Card>

            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" size="lg" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Proceed to Experience Package
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Experience Package, Suite Accommodation & Additional Details */}
        {step === 4 && (
          <div className="flex flex-col gap-6">
            <Card className="p-8 flex flex-col gap-8">
              {/* Package Tiers */}
              <div>
                <h2 className="text-2xl font-bold font-display text-[var(--semantic-text-primary)] mb-2">
                  Select Experience Tier
                </h2>
                <p className="text-xs sm:text-sm text-[var(--semantic-text-secondary)] mb-5">
                  Choose your level of cabin configuration and personalized spaceflight support.
                </p>

                <div className="grid grid-cols-1 gap-4">
                  {packages.map((pkg) => {
                    const isSelected = packageTier === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => setPackageTier(pkg.id)}
                        className={`p-6 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'bg-[var(--semantic-surface-panel)] border-[var(--semantic-border-focus)] shadow-md ring-1 ring-[var(--semantic-border-focus)]'
                            : 'bg-[var(--semantic-card-bg)] border-[var(--semantic-border-subtle)] hover:border-[var(--semantic-border-active)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <span className="text-base font-bold font-display text-[var(--semantic-text-primary)]">
                              {pkg.name}
                            </span>
                            <p className="text-xs text-[var(--semantic-text-secondary)] mt-1">{pkg.description}</p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[var(--semantic-action-primary-bg)] bg-[var(--semantic-action-primary-bg)] text-[var(--semantic-action-primary-fg)]'
                                : 'border-[var(--semantic-border-subtle)]'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 text-[var(--semantic-action-primary-fg)]" />}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[var(--semantic-border-subtle)] text-xs font-mono text-[var(--semantic-text-accent)]">
                          {pkg.features.map((feat, i) => (
                            <span key={i} className="px-2.5 py-1 rounded bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)]">
                              {feat}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Suite & Additional Flight Configuration Dropdowns */}
              <div className="pt-6 border-t border-[var(--semantic-border-subtle)] flex flex-col gap-5">
                <div>
                  <h3 className="text-lg font-bold font-display text-[var(--semantic-text-primary)]">
                    Cabin Accommodation & Mission Customization
                  </h3>
                  <p className="text-xs text-[var(--semantic-text-secondary)] mt-1">
                    Configure your dedicated suite alcove, pre-flight astronaut academy curriculum, and culinary profile.
                  </p>
                </div>

                <CustomSelect
                  label="Cabin Suite Allocation"
                  options={suiteOptions}
                  value={suiteAllocation}
                  onChange={setSuiteAllocation}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CustomSelect
                    label="Cosmonaut Acclimation Program"
                    options={trainingOptions}
                    value={trainingTrack}
                    onChange={setTrainingTrack}
                  />

                  <CustomSelect
                    label="Orbital Nutrition & Dietary Profile"
                    options={dietaryOptions}
                    value={dietaryProfile}
                    onChange={setDietaryProfile}
                  />
                </div>
              </div>

              {/* Passenger Contact Info */}
              <div className="pt-6 border-t border-[var(--semantic-border-subtle)] flex flex-col gap-4">
                <h3 className="text-lg font-bold font-display text-[var(--semantic-text-primary)]">
                  Lead Passenger Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Legal Name"
                    placeholder="e.g. Commander Julian Vance"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    errorMessage={errors.leadName}
                    required
                  />
                  <Input
                    label="Direct Email Address"
                    type="email"
                    placeholder="julian@aerospace.io"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    errorMessage={errors.leadEmail}
                    required
                  />
                </div>
                <Input
                  label="Emergency Liaison Contact (Optional)"
                  placeholder="Name and contact telephone"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                />
              </div>
            </Card>

            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" size="lg" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Review Expedition Summary
              </Button>
            </div>
          </div>
        )}

        {/* Step 5: Review & Itemized Summary */}
        {step === 5 && (
          <div className="flex flex-col gap-6">
            <Card className="p-8">
              <h2 className="text-2xl font-bold font-display text-[var(--semantic-text-primary)] mb-2">
                Expedition Dossier Review
              </h2>
              <p className="text-xs sm:text-sm text-[var(--semantic-text-secondary)] mb-6">
                Confirm your flight parameters before locking the simulated reservation.
              </p>

              <div className="flex flex-col gap-3 text-xs font-mono">
                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">DESTINATION</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold uppercase">{currentDestinationOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">LAUNCH WINDOW</span>
                  <span className="text-[var(--semantic-text-accent)] font-bold uppercase">{currentLaunchWindowOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">PASSENGERS ALLOCATED</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{currentPassengerOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">CABIN TIER</span>
                  <span className="text-[var(--semantic-text-accent)] font-bold">{currentPackage.name}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">SUITE ALLOCATION</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{currentSuiteOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">ACCLIMATION TRACK</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{currentTrainingOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">DIETARY PROFILE</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{currentDietaryOption.label}</span>
                </div>

                <div className="p-4 rounded-xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-subtle)] flex justify-between items-center">
                  <span className="text-[var(--semantic-text-secondary)]">PRIMARY EXPLORER</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{leadName} ({leadEmail})</span>
                </div>

                {/* Pricing Summary */}
                <div className="p-6 rounded-xl bg-[var(--semantic-surface-elevated)] border border-[var(--semantic-border-active)] mt-3 flex flex-col gap-2.5">
                  <div className="flex justify-between text-xs text-[var(--semantic-text-secondary)]">
                    <span>FARES PER PASSENGER (FICTIONAL)</span>
                    <span className="text-[var(--semantic-text-primary)] font-mono">${unitPrice.toLocaleString()} USD</span>
                  </div>
                  <div className="flex justify-between text-xs text-[var(--semantic-text-secondary)]">
                    <span>COSMONAUT ACADEMY READINESS</span>
                    <span className="text-[var(--semantic-status-nominal)] font-mono font-bold">INCLUDED ($0)</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[var(--semantic-text-primary)] pt-3 border-t border-[var(--semantic-border-subtle)] mt-1">
                    <span>ESTIMATED DEMONSTRATION TOTAL</span>
                    <span className="text-[var(--semantic-text-accent)] text-xl font-display">
                      ${totalFictionalPrice.toLocaleString()} USD
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--semantic-text-secondary)] opacity-80 mt-1">
                    Note: Completely simulated demonstration fare. No actual financial transaction is executed.
                  </span>
                </div>
              </div>
            </Card>

            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" size="lg" onClick={handleNext} rightIcon={<Check className="w-4 h-4" />}>
                Lock Demonstration Reservation
              </Button>
            </div>
          </div>
        )}

        {/* Step 6: Confirmation Screen */}
        {step === 6 && (
          <Card className="p-8 sm:p-12 text-center flex flex-col items-center gap-6 bg-[var(--semantic-card-bg)] border-[var(--semantic-status-nominal)]/40">
            <div className="w-20 h-20 rounded-full bg-[var(--semantic-status-nominal)]/15 border-2 border-[var(--semantic-status-nominal)] flex items-center justify-center text-[var(--semantic-status-nominal)] shadow-[0_0_30px_rgba(46,229,157,0.3)]">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <Badge variant="nominal" showPulse className="mb-2">
                SIMULATION COMPLETE
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-[var(--semantic-text-primary)]">
                EXPEDITION DOSSIER REGISTERED
              </h2>
              <p className="text-sm text-[var(--semantic-text-secondary)] max-w-md mt-2 mx-auto">
                Your flight request has been recorded in the demonstration telemetry log for the Starliner Apex.
              </p>
            </div>

            {/* Astronaut Flight Pass Card */}
            <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--semantic-surface-subtle)] border border-[var(--semantic-border-active)] text-left font-mono text-xs flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-[var(--semantic-border-subtle)] pb-3">
                <span className="text-[var(--semantic-text-accent)] font-bold">ORBIT PASSENGER MANIFEST</span>
                <span className="text-[var(--semantic-status-nominal)] font-bold">{confirmationCode}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div>
                  <span className="text-[var(--semantic-text-secondary)] block">EXPLORER</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold truncate">{leadName || 'Guest Explorer'}</span>
                </div>
                <div>
                  <span className="text-[var(--semantic-text-secondary)] block">WINDOW</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold uppercase">{currentLaunchWindowOption.value}</span>
                </div>
                <div>
                  <span className="text-[var(--semantic-text-secondary)] block">TRAJECTORY</span>
                  <span className="text-[var(--semantic-text-accent)] font-bold uppercase">{destination} ORBIT</span>
                </div>
                <div>
                  <span className="text-[var(--semantic-text-secondary)] block">STATUS</span>
                  <span className="text-[var(--semantic-status-nominal)] font-bold">NOMINAL PASS</span>
                </div>
                <div className="col-span-2 pt-2 border-t border-[var(--semantic-border-subtle)]">
                  <span className="text-[var(--semantic-text-secondary)] block">SUITE ALLOCATION</span>
                  <span className="text-[var(--semantic-text-primary)] font-bold">{currentSuiteOption.label}</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--semantic-status-warning)]/10 border border-[var(--semantic-status-warning)]/30 text-xs text-[var(--semantic-status-warning)] max-w-md">
              REMINDER: This is an artistic demonstration pass. No real commercial spaceflight reservation exists.
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button variant="secondary" onClick={handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
                Configure New Itinerary
              </Button>
              <Link to="/mission-control">
                <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Monitor Mission Radar
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
};
