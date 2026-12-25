import * as THREE from 'three';
import {
  createCarbonFiberTextures,
  createDrilledBrakeDiscTexture,
  createMetallicFlakeNormalMap,
  createTyreSidewallTexture,
} from './proceduralTextures';

export interface CarMaterialSet {
  paint: THREE.MeshPhysicalMaterial;
  carbon: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  rubber: THREE.MeshStandardMaterial;
  tyreSidewall: THREE.MeshStandardMaterial;
  wheel: THREE.MeshPhysicalMaterial;
  caliper: THREE.MeshPhysicalMaterial;
  brakeDisc: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  brushedAlu: THREE.MeshPhysicalMaterial;
  darkTrim: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  alcantara: THREE.MeshStandardMaterial;
  headlightLed: THREE.MeshStandardMaterial;
  taillightLed: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  hvOrange: THREE.MeshStandardMaterial;
  accentRed: THREE.MeshStandardMaterial;
  xrayShell: THREE.ShaderMaterial;
  dispose: () => void;
}

export function createXRayShaderMaterial(colorHex = '#88b4ff'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uScanColor: { value: new THREE.Color('#D5001C') },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uScanColor;
      varying vec3 vNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.4);

        float scanPos = sin(uTime * 1.15) * 2.5;
        float scanLine = exp(-pow((vWorldPos.z - scanPos) * 5.0, 2.0));

        float grid = step(0.92, fract(vWorldPos.z * 8.0)) + step(0.94, fract(vWorldPos.y * 10.0));
        grid = clamp(grid, 0.0, 1.0) * 0.22;

        vec3 col = uColor * (fresnel * 1.35 + grid + 0.06) + uScanColor * scanLine * 1.8;
        float alpha = clamp(fresnel * 0.62 + grid * 0.35 + scanLine * 0.55 + 0.04, 0.0, 0.9);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function createCarMaterialSet(opts: {
  paintHex: string;
  paintMetalness?: number;
  paintRoughness?: number;
  paintIridescence?: number;
  wheelHex?: string;
  wheelRoughness?: number;
  caliperHex?: string;
  isSoftwareGl?: boolean;
}): CarMaterialSet {
  const { map: carbonMap, roughnessMap: carbonRough } = createCarbonFiberTextures();
  const flakeNormal = createMetallicFlakeNormalMap();
  const tyreTex = createTyreSidewallTexture();
  const discTex = createDrilledBrakeDiscTexture();

  const paint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(opts.paintHex),
    metalness: opts.paintMetalness ?? 0.68,
    roughness: opts.paintRoughness ?? 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    normalMap: flakeNormal,
    normalScale: new THREE.Vector2(0.06, 0.06),
    iridescence: opts.paintIridescence ?? 0,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.35,
  });

  const carbon = new THREE.MeshPhysicalMaterial({
    map: carbonMap,
    roughnessMap: carbonRough,
    metalness: 0.35,
    roughness: 0.32,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.15,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0c1218'),
    metalness: 0.1,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: opts.isSoftwareGl ? 0.56 : 0.42,
    depthWrite: false,
    ior: 1.5,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#131417'),
    roughness: 0.86,
    metalness: 0.04,
  });

  const tyreSidewall = new THREE.MeshStandardMaterial({
    map: tyreTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const wheel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(opts.wheelHex ?? '#1e1f23'),
    metalness: 0.84,
    roughness: opts.wheelRoughness ?? 0.28,
    clearcoat: 0.4,
    envMapIntensity: 1.35,
  });

  const caliper = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(opts.caliperHex ?? '#D5001C'),
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const brakeDisc = new THREE.MeshStandardMaterial({
    map: discTex,
    metalness: 0.78,
    roughness: 0.36,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d4d8de'),
    metalness: 0.98,
    roughness: 0.08,
    envMapIntensity: 1.5,
  });

  const brushedAlu = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8e949d'),
    metalness: 0.92,
    roughness: 0.26,
    anisotropy: opts.isSoftwareGl ? 0 : 0.8,
    envMapIntensity: 1.25,
  });

  const darkTrim = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#17181c'),
    metalness: 0.22,
    roughness: 0.62,
  });

  const leather = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1a1b1f'),
    metalness: 0.08,
    roughness: 0.56,
  });

  const alcantara = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141518'),
    metalness: 0.04,
    roughness: 0.92,
  });

  const headlightLed = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#dbeeff'),
    emissiveIntensity: 2.2,
    roughness: 0.12,
  });

  const taillightLed = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff1833'),
    emissive: new THREE.Color('#D5001C'),
    emissiveIntensity: 2.6,
    roughness: 0.15,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c87544'),
    metalness: 0.95,
    roughness: 0.24,
  });

  const hvOrange = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff6a00'),
    emissive: new THREE.Color('#ff5500'),
    emissiveIntensity: 0.25,
    roughness: 0.4,
    metalness: 0.1,
  });

  const accentRed = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D5001C'),
    emissive: new THREE.Color('#66000d'),
    emissiveIntensity: 0.35,
    roughness: 0.26,
    metalness: 0.35,
  });

  const xrayShell = createXRayShaderMaterial();

  const textures = [carbonMap, carbonRough, flakeNormal, tyreTex, discTex];
  const allMats = [
    paint,
    carbon,
    glass,
    rubber,
    tyreSidewall,
    wheel,
    caliper,
    brakeDisc,
    chrome,
    brushedAlu,
    darkTrim,
    leather,
    alcantara,
    headlightLed,
    taillightLed,
    copper,
    hvOrange,
    accentRed,
    xrayShell,
  ];

  return {
    paint,
    carbon,
    glass,
    rubber,
    tyreSidewall,
    wheel,
    caliper,
    brakeDisc,
    chrome,
    brushedAlu,
    darkTrim,
    leather,
    alcantara,
    headlightLed,
    taillightLed,
    copper,
    hvOrange,
    accentRed,
    xrayShell,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      allMats.forEach((m) => m.dispose());
    },
  };
}
