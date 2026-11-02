import * as THREE from 'three';

// Cache loaded textures in memory to avoid redundant network loads and GPU transfers
const textureCache = new Map<string, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

function loadTexture(
  url: string,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
  anisotropy = 4,
  generateMipmaps = true
): THREE.Texture {
  if (textureCache.has(url)) return textureCache.get(url)!;

  const texture = textureLoader.load(url);
  texture.colorSpace = colorSpace;
  texture.generateMipmaps = generateMipmaps;
  texture.minFilter = generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : anisotropy;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  textureCache.set(url, texture);
  return texture;
}

/**
 * Authentic NASA Blue Marble Earth Day Albedo Map (2048x1024)
 * Source: NASA Goddard / Solar System Scope (CC BY 4.0)
 */
export function getEarthTexture(): THREE.Texture {
  return loadTexture('/textures/planets/earth_day.jpg', THREE.SRGBColorSpace, 4, true);
}

/**
 * Authentic NASA MODIS Earth Cloud Layer Map (2048x1024)
 * Source: NASA Earth Observatory / Solar System Scope (CC BY 4.0)
 * Note: Cloud vapor does not require mipmaps, saving GPU decode time.
 */
export function getEarthCloudTexture(): THREE.Texture {
  return loadTexture('/textures/planets/earth_clouds.jpg', THREE.SRGBColorSpace, 2, false);
}

/**
 * Authentic NASA Black Marble Earth Night City Lights Map (2048x1024)
 * Source: NASA/NOAA Suomi NPP VIIRS / Solar System Scope (CC BY 4.0)
 */
export function getEarthNightTexture(): THREE.Texture {
  return loadTexture('/textures/planets/earth_night.jpg', THREE.SRGBColorSpace, 2, false);
}

/**
 * High-Precision Earth Specular / Roughness Map (2048x1024)
 * Defines glassy ocean reflection vs matte continental soil/vegetation
 * Note: Specular mask does not require mipmaps, saving GPU decode time.
 */
export function getEarthSpecularTexture(): THREE.Texture {
  return loadTexture('/textures/planets/earth_specular.png', THREE.NoColorSpace, 2, false);
}

/**
 * Authentic NASA LRO/LROC Lunar Surface Mosaic Map (2048x1024)
 * Source: NASA Lunar Reconnaissance Orbiter / Solar System Scope (CC BY 4.0)
 */
export function getMoonTexture(): THREE.Texture {
  return loadTexture('/textures/planets/moon.jpg', THREE.SRGBColorSpace, 4, true);
}

/**
 * Authentic NASA Viking / MRO Mars Surface Albedo Map (2048x1024)
 * Source: NASA/JPL/USGS Astrogeology / Solar System Scope (CC BY 4.0)
 */
export function getMarsTexture(): THREE.Texture {
  return loadTexture('/textures/planets/mars.jpg', THREE.SRGBColorSpace, 4, true);
}

/**
 * Authentic NASA Cassini Saturn Atmospheric Banding Map (2048x1024)
 * Source: NASA/JPL Cassini Imaging Team / Solar System Scope (CC BY 4.0)
 */
export function getSaturnTexture(): THREE.Texture {
  return loadTexture('/textures/planets/saturn.jpg', THREE.SRGBColorSpace, 4, true);
}

/**
 * Authentic NASA Cassini Saturn Ring Radial Optical Depth Map (2048x125)
 * Source: NASA Cassini Radio Occultation & ISS Data / Solar System Scope (CC BY 4.0)
 * Note: 1D radial ring strip must not generate mipmaps to avoid outer boundary artifacts.
 */
export function getSaturnRingTexture(): THREE.Texture {
  return loadTexture('/textures/planets/saturn_ring.png', THREE.SRGBColorSpace, 2, false);
}
