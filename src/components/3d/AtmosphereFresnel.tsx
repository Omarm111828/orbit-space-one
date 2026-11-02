import React, { useMemo } from 'react';
import * as THREE from 'three';

interface AtmosphereFresnelProps {
  color?: string;
  radius?: number;
  glowScale?: number;
  intensityMultiplier?: number;
  sunPosition?: [number, number, number];
}

export const AtmosphereFresnel: React.FC<AtmosphereFresnelProps> = ({
  color = '#4BA3E3',
  radius = 2.0,
  glowScale = 1.025,
  intensityMultiplier = 1.0,
  sunPosition = [6, 3, 5],
}) => {
  const uniforms = useMemo(
    () => ({
      color: { value: new THREE.Color(color) },
      intensityMultiplier: { value: intensityMultiplier },
      sunDirection: { value: new THREE.Vector3(...sunPosition).normalize() },
    }),
    [color, intensityMultiplier, sunPosition]
  );

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldNormal;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 color;
    uniform float intensityMultiplier;
    uniform vec3 sunDirection;

    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldNormal;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);

      // Inverted Fresnel: center of planet is 100% clear (fresnel = 0.0)
      // Silhouette edge is 100% luminous (fresnel = 1.0)
      float viewDot = clamp(dot(normal, viewDir), 0.0, 1.0);
      float fresnel = pow(1.0 - viewDot, 3.8);

      // Rayleigh scattering: atmosphere glows brighter on the sunlit horizon
      vec3 worldNorm = normalize(vWorldNormal);
      float sunFacing = dot(worldNorm, normalize(sunDirection));
      float sunIllumination = smoothstep(-0.25, 0.45, sunFacing) * 0.8 + 0.2;

      float alpha = fresnel * sunIllumination * 0.95 * intensityMultiplier;
      gl_FragColor = vec4(color, alpha);
    }
  `;

  return (
    <mesh scale={[glowScale, glowScale, glowScale]} aria-hidden="true">
      <sphereGeometry args={[radius, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        blending={THREE.AdditiveBlending}
        side={THREE.FrontSide}
        depthWrite={false}
      />
    </mesh>
  );
};
