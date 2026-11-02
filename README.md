# ORBIT — Luxury Commercial Human Spaceflight

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r187-black?logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA_(100%2F100)-success)](#performance--accessibility-highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> [!IMPORTANT]
> **SIMULATION & DEMONSTRATION DISCLAIMER**  
> **ORBIT is a fictional luxury commercial human spaceflight concept application.** All flight profiles, celestial destinations, orbital trajectories, pricing models, spacecraft specifications, launch windows, and Mission Control telemetry streams are simulated demonstration data created strictly for UI/UX architectural, engineering, and visual design purposes. ORBIT does not sell commercial spaceflights or represent an operational aerospace launch provider.

---

## Table of Contents

1. [Project Overview & Concept](#project-overview--concept)
2. [Key Features](#key-features)
3. [Six-Page Experience Sitemap](#six-page-experience-sitemap)
4. [Technology Stack & Architecture](#technology-stack--architecture)
5. [3D Celestial Rendering Pipeline](#3d-celestial-rendering-pipeline)
6. [Design System & Dual Theme Architecture](#design-system--dual-theme-architecture)
7. [Booking Flow Architecture](#booking-flow-architecture)
8. [Performance & Accessibility Highlights](#performance--accessibility-highlights)
9. [Visual Showcase & Screenshots](#visual-showcase--screenshots)
10. [Local Development & Build Instructions](#local-development--build-instructions)
11. [Deployment Configuration](#deployment-configuration)
12. [Asset Provenance & Attributions](#asset-provenance--attributions)
13. [License](#license)

---

## Project Overview & Concept

**ORBIT** represents an editorial, luxury approach to civilian human spaceflight. Drawing inspiration from NASA mission archives, Cassini photographic data, and high-end aerospace editorial design, ORBIT reimagines commercial space travel not as an abrasive technical dashboard, but as a serene, scientifically grounded journey.

The platform unites:
- **Photorealistic Planetary Exploration**: Real astronomical albedo maps, dynamic Rayleigh limb scattering shaders, and interactive orbital mechanics.
- **Dual Visual Identity**: A default Deep Space Dark Mode paired with a premium aerospace editorial Light Mode (`#E9EEF4` canvas).
- **Flawless Engineering Rigor**: 100/100 Lighthouse Accessibility, zero-CLS responsive layouts, route-level and 3D component-level code splitting, and fully keyboard-accessible custom Listbox comboboxes.

---

## Key Features

- **Interactive 3D WebGL Spheres**: Photorealistic procedural planets (Earth, Moon, Mars, Saturn with 3D shadow-casting rings) powered by Three.js and React Three Fiber.
- **Custom Atmospheric Fresnel Shader**: Physically simulated Rayleigh scattering atmosphere that glows brighter toward the solar horizon while preserving deep-space contrast.
- **Dual Dark / Light Theme System**: Complete design token abstraction via CSS custom properties with zero-flash page hydration, accessible Sun/Moon toggle, and `localStorage` persistence.
- **6-Step Interactive Flight Reservation Wizard**: Multi-step booking flow featuring dynamic itinerary pricing, date scheduling, passenger manifest dossiers, accommodation suites, and an instant downloadable/printable boarding pass.
- **Accessible Custom Select Listbox**: Custom React Portal combobox with full W3C ARIA 1.2 listbox compliance, arrow-key navigation, typeahead, downward priority positioning, and responsive height clamping.
- **Mission Control Simulation**: Live 2D Mercator orbital ground-track visualizer with dynamic orbital inclination sine curves, apogee tracking, and simulated ground station signal telemetry.
- **Editorial Typography & Layout**: Typographic pairing of Syne (Display), Space Grotesk (Body), and JetBrains Mono (Telemetry) with strict Zero-Emoji standards (Lucide icons exclusively).

---

## Six-Page Experience Sitemap

```
ORBIT Aerospace Experience
│
├── / (Home)
│   ├── Orbital Hero Stage (Photorealistic 3D Earth Orbit Sanctuary)
│   ├── Flight Program VII Mission Telemetry
│   ├── Experiential Pillars (Centrifuge Academy, Ascent, Overview Effect)
│   ├── Starliner Fleet Overview
│   └── Astronaut Testimonial Matrix & Booking CTA
│
├── /destinations (Destinations Explorer)
│   ├── Real-Time Celestial Switcher (Earth, Moon, Mars, Saturn)
│   ├── 3D Photorealistic Celestial Model with Drag-to-Rotate
│   ├── Trajectory Metrics (Apogee, Transit Duration, Velocity, Gravity)
│   ├── Day-by-Day Expedition Itinerary Breakdown
│   └── Direct Flight Reservation Deep-Link
│
├── /experience (The Cosmonaut Experience)
│   ├── Five-Phase Journey Timeline (Academy, Ascent, Microgravity, Overview, Re-entry)
│   ├── Cosmonaut Safety Protocols & Centrifuge Acclimation
│   ├── Microgravity Living Standards (Michelin-inspired dining, acoustic alcoves)
│   └── Medical & Physical Eligibility Criteria
│
├── /spacecraft (Starliner Apex Vehicle Specs)
│   ├── Dual Delta-Lifting Body Architecture Cutaway
│   ├── Propulsion Specifications (LOX/Methane Aerospike + Ion Thrusters)
│   ├── Interactive Subsystem Tabs (Avionics, ECLSS, Heat Shield, Cabin)
│   └── Safety Abort Envelope Telemetry
│
├── /mission-control (Real-Time Flight Telemetry)
│   ├── Live 2D Mercator Orbital Ground Track (51.6° Inclination)
│   ├── Telemetry Metrics (Orbital Speed, Ground Track, Solar Array Output)
│   ├── Spacecraft Subsystem Health & Atmospheric Scrubbing Gauges
│   └── Deep Space Ground Station Uplink Status (Goldstone, Madrid, Canberra)
│
└── /booking (Interactive Flight Reservation Wizard)
    ├── Step 1: Destination Selection (Earth, Moon, Mars, Saturn)
    ├── Step 2: Launch Window & Trajectory Scheduling
    ├── Step 3: Passenger Count & Cosmonaut Manifest Details
    ├── Step 4: Accommodation Suite & Training Program Tier
    ├── Step 5: Reservation Review, Dietary & Medical Declarations
    └── Step 6: Booking Confirmation & Printable Digital Boarding Pass
```

---

## Technology Stack & Architecture

```
┌────────────────────────────────────────────────────────┐
│                      Client Layer                      │
│      React 19  •  TypeScript (Strict)  •  Vite 6       │
└───────────────────────────┬────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Presentation │   │  3D Graphics  │   │  Interaction  │
│  Tailwind v4  │   │   Three.js    │   │ React Router7 │
│  DTCG Tokens  │   │ React Three   │   │ Custom Select │
│  Dual Theme   │   │     Fiber     │   │     GSAP      │
└───────────────┘   └───────────────┘   └───────────────┘
```

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | [React 19](https://react.dev/) | Component architecture, lazy loading, and state hooks |
| **Build Tool** | [Vite 6](https://vitejs.dev/) | Sub-second HMR, rollup chunking, and modern ESM bundling |
| **Type Safety** | [TypeScript 5.7](https://www.typescriptlang.org/) | Strict null checks, complete prop interfaces, zero `any` |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | CSS variables-first design tokens with zero runtime overhead |
| **3D Rendering** | [Three.js](https://threejs.org/) + [@react-three/fiber](https://r3f.docs.pmnd.rs/) | WebGL celestial canvas with GLSL shaders and OrbitControls |
| **Motion** | [GSAP 3](https://greensock.com/gsap/) + ScrollTrigger | Editorial narrative scroll reveals respecting `prefers-reduced-motion` |
| **Icons** | [Lucide React](https://lucide.dev/) | Cohesive vector aerospace iconography (Zero Emoji policy) |
| **Routing** | [React Router v7](https://reactrouter.com/) | Client-side routing with code-split route fallbacks |

---

## 3D Celestial Rendering Pipeline

The 3D rendering pipeline in `src/components/3d/` provides realistic astronomical planetary visualizations while maintaining high frame rates and low bundle weight:

### 1. Photorealistic Astronomical Maps
- **Earth**: NASA Blue Marble 2048×1024 albedo surface map, NASA MODIS semi-transparent cloud layer with independent axial rotation, and high-precision ocean specular roughness map.
- **Moon**: NASA Lunar Reconnaissance Orbiter (LRO) high-contrast regolith mosaic.
- **Mars**: NASA Viking / MRO USGS Astrogeology color albedo map.
- **Saturn**: NASA Cassini atmospheric banding map paired with a 1D radial ring density alpha map casting dynamic shadows onto the planetary sphere.

### 2. Custom Atmospheric Fresnel Shader (`AtmosphereFresnel.tsx`)
A custom GLSL shader that evaluates inverted camera-normal dot products to simulate Rayleigh atmospheric scattering. The horizon atmosphere blooms naturally when facing the sun position while remaining transparent in nadir viewing.

### 3. Rendering Performance Optimizations
- **Selective Texture Loading**: Textures are conditionally loaded into GPU memory only for the currently active celestial body.
- **Selective Mipmap Generation**: Disabled mipmap generation on smooth clouds, specular masks, and radial rings to eliminate hundreds of milliseconds of main-thread decode time.
- **Shadow Pass Isolation**: Terrestrial bodies (Earth, Moon, Mars) bypass shadow map depth passes since their dark sides are calculated naturally by PBR directional light cosine terms. Only Saturn executes shadow mapping for its ring system.
- **Adaptive Tessellation**: Spheres render with 64 segments on desktop (pristine curvature) and 48 on mobile (saving vertex shader memory).
- **Mobile DPR Clamping**: Device Pixel Ratio is clamped to 1.0 on mobile viewports (`window.innerWidth < 768`), reducing fragment shader fill rate by >50%.

---

## Design System & Dual Theme Architecture

ORBIT implements a comprehensive 3-tier Design Token architecture based on the DTCG (Design Tokens Community Group) standard:

```
Primitive Tokens (Colors, Typography, Spacing, Shadows)
       │
       ▼
Semantic Tokens (--semantic-surface, --semantic-text, --semantic-border)
       │
       ▼
Component Tokens (Button, Card, Badge, CustomSelect)
```

### Dark Mode (Default)
- **Canvas / Base Background**: `#070A12` (Cosmic void deep black)
- **Panel Surface**: `rgba(13, 20, 36, 0.75)` with `backdrop-filter: blur(16px)`
- **Accent Primary**: `#59BFFF` (Celestial cyan)
- **Secondary Accent**: `#947CFF` (Deep orbital violet)
- **Status Nominal**: `#2EE59D` (Telemetry green)

### Light Mode (Aerospace Editorial)
- **Canvas / Base Background**: `#E9EEF4` (Clean aerospace titanium gray — avoids harsh pure white)
- **Panel Surface**: `#FFFFFF` with subtle slate borders (`#CCD6E1`)
- **Primary Text**: `#17263A` (Deep navy with &gt; 11:1 contrast)
- **Secondary Text**: `#52657B` (Muted slate with &gt; 5.4:1 contrast)
- **Accent Primary**: `#287DB5` (Subdued high-altitude sky blue)

### Zero-Flash Theme Initialization
An inline head script in `index.html` inspects `localStorage` and system preferences before stylesheet evaluation, preventing Flash of Unstyled Theme (FOUT).

---

## Booking Flow Architecture

The 6-step flight reservation wizard in `src/pages/Booking/index.tsx` guides the user through an accessible booking flow:

1. **Step 1: Destination Selection**: Choose between Earth Orbit Sanctuary, The Lunar Gateway, Mars Odyssey Horizon, or Saturn Ring Concept.
2. **Step 2: Trajectory Scheduling**: Dynamic launch windows calibrated per destination with real-time flight duration calculation.
3. **Step 3: Cosmonaut Manifest**: Passenger count selection and individual passenger dossier entries (legal name, nationality, passport ID, emergency contact).
4. **Step 4: Suite & Training Tier**: Choose between Observation Staterooms or Fused-Silica Panoramic Suites, paired with Cosmonaut Academy training packages.
5. **Step 5: Review & Declarations**: Itemized financial breakdown with simulated flight taxes, dietary preferences, and medical fitness affirmations.
6. **Step 6: Digital Boarding Pass**: Instant confirmation displaying simulated mission code, seat assignments, terminal gate, and a printable boarding pass.

---

## Performance & Accessibility Highlights

Verified empirical measurements from Lighthouse 12.8.2 against the compiled production build:

### Lighthouse Audit Telemetry

| Route | Desktop Perf | Mobile Perf | Accessibility | Best Practices | SEO | Desktop TBT | Desktop FCP/LCP |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Home (`/`)** | **75** | **28** | **100** | **100** | **100** | **480 ms** | 0.6 s / 0.6 s |
| **Destinations (`/destinations`)** | **76** | **27** | **100** | **100** | **100** | **470 ms** | 0.6 s / 0.6 s |
| **Experience (`/experience`)** | **88** | **56** | **100** | **100** | **100** | **0 ms** | 1.3 s / 1.3 s |
| **Spacecraft (`/spacecraft`)** | **96** | **49** | **100** | **100** | **100** | **0 ms** | 0.8 s / 0.8 s |
| **Mission Control (`/mission-control`)** | **86** | **55** | **100** | **100** | **100** | **0 ms** | 1.3 s / 1.3 s |
| **Booking (`/booking`)** | **83** | **57** | **100** | **100** | **100** | **0 ms** | 1.6 s / 1.6 s |

- **Zero Blocking Time on Non-3D Routes**: Non-3D desktop pages achieve **0 ms TBT**.
- **91% Initial Payload Reduction**: Route-level code splitting isolates the 1.16 MB Three.js bundle, delivering non-3D routes with only ~140 kB initial JavaScript.
- **WCAG 2.2 AA (100/100)**: All foreground/background contrast pairs exceed 4.5:1 (up to 12:1). Headings follow strict non-skipping hierarchies.

---

## Visual Showcase & Screenshots

High-resolution visual QA captures across Desktop (1440px) and Mobile (375px) viewports:

| Desktop (Dark Mode) | Desktop (Light Mode) |
| :---: | :---: |
| ![Home Hero Dark](screenshots/desktop/home_dark_1440.png) | ![Home Hero Light](screenshots/desktop/home_light_1440.png) |
| *Home Hero Stage (Dark)* | *Home Hero Stage (Light)* |
| ![Destinations Dark](screenshots/desktop/destinations_dark_1440.png) | ![Destinations Light](screenshots/desktop/destinations_light_1440.png) |
| *Destinations Planetary Explorer (Dark)* | *Destinations Planetary Explorer (Light)* |
| ![Mission Control Dark](screenshots/desktop/mission_control_dark_1440.png) | ![Mission Control Light](screenshots/desktop/mission_control_light_1440.png) |
| *Live Mission Control Dashboard (Dark)* | *Live Mission Control Dashboard (Light)* |
| ![Booking Flow Dark](screenshots/desktop/booking_dark_1440.png) | ![Booking Flow Light](screenshots/desktop/booking_light_1440.png) |
| *Booking Reservation Flow (Dark)* | *Booking Reservation Flow (Light)* |

### Mobile Viewport Previews (375px)

| Home Mobile | Destinations Mobile | Spacecraft Mobile | Booking Mobile |
| :---: | :---: | :---: | :---: |
| ![Home Mobile](screenshots/mobile/home_dark_375.png) | ![Destinations Mobile](screenshots/mobile/destinations_dark_375.png) | ![Spacecraft Mobile](screenshots/mobile/spacecraft_dark_375.png) | ![Booking Mobile](screenshots/mobile/booking_dark_375.png) |

---

## Local Development & Build Instructions

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ LTS recommended)
- **npm**: v9.0.0 or higher (or pnpm / yarn)

### 1. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/orbit.git

# Enter project root
cd orbit

# Install dependencies
npm install
```

### 2. Development Server
```bash
# Start local development server with Vite HMR
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Production Build & Verification
```bash
# Type check with TypeScript and compile production bundle into dist/
npm run build

# Preview the compiled production build locally
npm run preview
```

### 4. Running Quality Gates
```bash
# Run automated no-emoji and native-select linting gates
npm run lint

# Run multi-viewport dropdown positioning and interaction tests
npm run test:dropdown

# Run comprehensive 12-run Lighthouse audit suite
npm run audit:lighthouse
```

---

## Deployment Configuration

ORBIT is pre-configured for zero-configuration deployment to [Vercel](https://vercel.com/):

- **SPA Rewrites**: `vercel.json` includes wildcard route rewrites (`/(.*) -> /index.html`) ensuring deep links and nested refreshes work out of the box.
- **Cache Headers**: 1-year immutable caching on `/assets/(.*)` and `/textures/(.*)`.
- **Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Asset Provenance & Attributions

Planetary surface maps and astronomical textures are derived from real astronomical missions processed by **Solar System Scope** under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license and public domain NASA/JPL policies:

- **Earth Day Albedo Map**: Courtesy of Solar System Scope, derived from NASA Goddard Visible Earth (*NASA Blue Marble: Next Generation*).
- **Earth Cloud Layer Map**: Courtesy of Solar System Scope, derived from NASA Earth Observatory / MODIS telemetry.
- **Earth Night City Lights**: Courtesy of Solar System Scope, derived from NASA/NOAA Suomi NPP VIIRS data.
- **Moon Surface Map**: Courtesy of Solar System Scope, based on NASA Lunar Reconnaissance Orbiter (LRO/LROC) data.
- **Mars Surface Map**: Courtesy of Solar System Scope, based on NASA/JPL/USGS Viking and MRO planetary datasets.
- **Saturn & Rings Maps**: Courtesy of Solar System Scope, derived from NASA/JPL-Caltech Cassini mission optical depth data.

For full license texts, source URLs, and attribution statements, see [ASSETS_LICENSES.md](ASSETS_LICENSES.md).

---

## License

MIT &copy; 2026 ORBIT Commercial Aerospace Inc. All rights reserved.
