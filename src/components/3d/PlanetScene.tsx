import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  getEarthTexture,
  getEarthCloudTexture,
  getEarthSpecularTexture,
  getMoonTexture,
  getMarsTexture,
  getSaturnTexture,
  getSaturnRingTexture,
} from './textures';
import { AtmosphereFresnel } from './AtmosphereFresnel';

interface PlanetSceneProps {
  planetId: 'earth' | 'moon' | 'mars' | 'saturn';
  autoRotate?: boolean;
}

export const PlanetScene: React.FC<PlanetSceneProps> = ({
  planetId,
  autoRotate = true,
}) => {
  const planetGroupRef = useRef<THREE.Group>(null);
  const cloudMeshRef = useRef<THREE.Mesh>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Conditionally load textures only for the active celestial body to eliminate redundant network & GPU decodes
  const earthTexture = useMemo(
    () => (planetId === 'earth' ? getEarthTexture() : null),
    [planetId]
  );
  const earthCloudTexture = useMemo(
    () => (planetId === 'earth' ? getEarthCloudTexture() : null),
    [planetId]
  );
  const earthSpecularTexture = useMemo(
    () => (planetId === 'earth' ? getEarthSpecularTexture() : null),
    [planetId]
  );
  const moonTexture = useMemo(
    () => (planetId === 'moon' ? getMoonTexture() : null),
    [planetId]
  );
  const marsTexture = useMemo(
    () => (planetId === 'mars' ? getMarsTexture() : null),
    [planetId]
  );
  const saturnTexture = useMemo(
    () => (planetId === 'saturn' ? getSaturnTexture() : null),
    [planetId]
  );
  const saturnRingTexture = useMemo(
    () => (planetId === 'saturn' ? getSaturnRingTexture() : null),
    [planetId]
  );

  // Frame animation: continuous independent physical rotation
  useFrame((_, delta) => {
    if (prefersReducedMotion || !autoRotate) return;

    if (planetGroupRef.current) {
      // Planet axial rotation (radians per second)
      const rotationSpeed = planetId === 'saturn' ? 0.045 : 0.035;
      planetGroupRef.current.rotation.y += delta * rotationSpeed;
    }

    if (cloudMeshRef.current) {
      // Independent atmospheric cloud layer rotates slightly faster than terrestrial crust
      cloudMeshRef.current.rotation.y += delta * 0.055;
    }
  });

  // Adaptive geometry resolution: 64 segments on desktop (pristine curvature), 48 on mobile (conserves vertices)
  const sphereSegments = typeof window !== 'undefined' && window.innerWidth < 768 ? 48 : 64;

  return (
    <>
      {/* Lighting Setup: Natural directional sunlight + deep space ambient */}
      <ambientLight intensity={0.12} />
      <directionalLight
        position={[6, 3, 5]}
        intensity={2.8}
        color="#FFFDF5"
        castShadow={planetId === 'saturn'}
        shadow-mapSize={planetId === 'saturn' ? [1024, 1024] : [256, 256]}
        shadow-bias={-0.0001}
      />
      {/* Subtle deep-space fill light to prevent fully crushed blacks */}
      <directionalLight position={[-6, -2, -4]} intensity={0.08} color="#2A3850" />

      {/* OrbitControls for smooth interactive rotation with inertia damping */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping={true}
        dampingFactor={0.06}
        rotateSpeed={0.7}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(Math.PI * 3) / 4}
      />

      {/* Background Starfield */}
      <Starfield />

      {/* Planet Root Group with Astronomical Axial Tilt */}
      <group
        ref={planetGroupRef}
        rotation={
          planetId === 'saturn'
            ? [0.44, 0, -0.18]
            : planetId === 'earth'
            ? [0.22, 1.25, 0]
            : [0.18, 0, 0]
        }
      >
        {/* ===================================================================
            1. EARTH SCENE (NASA Blue Marble + High-Contrast Continents & Clouds)
            =================================================================== */}
        {planetId === 'earth' && earthTexture && earthCloudTexture && (
          <group>
            {/* Core Earth Sphere with Real Continents & Specular Oceans */}
            <mesh>
              <sphereGeometry args={[2.0, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={earthTexture}
                roughnessMap={earthSpecularTexture || undefined}
                roughness={0.75}
                metalness={0.06}
              />
            </mesh>

            {/* Independent Atmospheric Cloud Layer */}
            <mesh ref={cloudMeshRef}>
              <sphereGeometry args={[2.022, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={earthCloudTexture}
                transparent={true}
                blending={THREE.AdditiveBlending}
                opacity={0.82}
                depthWrite={false}
              />
            </mesh>

            {/* Razor-thin Directional Atmospheric Rayleigh Limb Glow */}
            <AtmosphereFresnel
              color="#4BA3E3"
              radius={2.0}
              glowScale={1.025}
              intensityMultiplier={1.0}
              sunPosition={[6, 3, 5]}
            />
          </group>
        )}

        {/* ===================================================================
            2. MOON SCENE (NASA LRO High-Contrast Regolith & Craters)
            =================================================================== */}
        {planetId === 'moon' && moonTexture && (
          <group>
            <mesh>
              <sphereGeometry args={[1.9, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={moonTexture}
                roughness={0.94}
                metalness={0.02}
              />
            </mesh>
            {/* Subtle lunar surface limb definition (no atmosphere) */}
            <AtmosphereFresnel
              color="#D8DEE9"
              radius={1.9}
              glowScale={1.015}
              intensityMultiplier={0.15}
              sunPosition={[6, 3, 5]}
            />
          </group>
        )}

        {/* ===================================================================
            3. MARS SCENE (NASA Viking/MRO Albedo, Valles Marineris & Polar Ice)
            =================================================================== */}
        {planetId === 'mars' && marsTexture && (
          <group>
            <mesh>
              <sphereGeometry args={[1.95, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={marsTexture}
                roughness={0.86}
                metalness={0.05}
              />
            </mesh>

            {/* Thin Delicate Dusty Terracotta Atmosphere */}
            <AtmosphereFresnel
              color="#E07A5F"
              radius={1.95}
              glowScale={1.025}
              intensityMultiplier={0.4}
              sunPosition={[6, 3, 5]}
            />
          </group>
        )}

        {/* ===================================================================
            4. SATURN SCENE (Cassini Cloud Bands + 3D Rings & Shadow Casting)
            =================================================================== */}
        {planetId === 'saturn' && saturnTexture && saturnRingTexture && (
          <group>
            {/* Saturn Core Gas Giant */}
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[1.4, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={saturnTexture}
                roughness={0.65}
                metalness={0.05}
              />
            </mesh>

            {/* Subtle Golden Methane Haze */}
            <AtmosphereFresnel
              color="#E6C280"
              radius={1.4}
              glowScale={1.022}
              intensityMultiplier={0.3}
              sunPosition={[6, 3, 5]}
            />

            {/* 3D Ring Geometry with Cassini Division & Cast Shadow */}
            <SaturnRingsRadial
              innerRadius={1.75}
              outerRadius={3.25}
              texture={saturnRingTexture}
            />
          </group>
        )}
      </group>
    </>
  );
};

// =============================================================================
// Saturn 3D Radial Ring Sub-Component
// =============================================================================
const SaturnRingsRadial: React.FC<{
  innerRadius: number;
  outerRadius: number;
  texture: THREE.Texture;
}> = ({ innerRadius, outerRadius, texture }) => {
  const ringGeometry = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 128, 8);
    const pos = geo.attributes.position;
    const uvs = geo.attributes.uv;

    // Map radial distance (inner to outer) to UV coordinate U
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const dist = Math.sqrt(x * x + y * y);
      const normDist = (dist - innerRadius) / (outerRadius - innerRadius);
      uvs.setXY(i, normDist, 0.5);
    }
    uvs.needsUpdate = true;
    return geo;
  }, [innerRadius, outerRadius]);

  return (
    <mesh
      geometry={ringGeometry}
      rotation={[-Math.PI / 2, 0, 0]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        map={texture}
        side={THREE.DoubleSide}
        transparent={true}
        opacity={0.96}
        roughness={0.7}
        metalness={0.05}
        depthWrite={false}
      />
    </mesh>
  );
};

// =============================================================================
// Starfield Sub-Component (Natural Deep Space Starlight)
// =============================================================================
const Starfield: React.FC = () => {
  const [starPositions] = useMemo(() => {
    const count = 550;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 20 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return [positions];
  }, []);

  return (
    <points aria-hidden="true">
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[starPositions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color="#F1F4FA"
        transparent={true}
        opacity={0.7}
        sizeAttenuation={true}
      />
    </points>
  );
};
