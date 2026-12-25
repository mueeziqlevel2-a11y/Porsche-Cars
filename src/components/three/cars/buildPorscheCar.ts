import * as THREE from 'three';
import { ANATOMY_PARTS, CarModel, PaintOption } from '../../../data/cars';
import { CarMaterialSet, createCarMaterialSet } from '../materials/carMaterials';
import { createSideStripeTexture, LiveGaugeClusterTexture } from '../materials/proceduralTextures';
import { AnimatedEngineRig, buildInterior, buildPowertrain, buildWheelAssembly, tagPart } from './buildParts';

export interface BuiltPorscheCar {
  root: THREE.Group;
  model: CarModel;
  mats: CarMaterialSet;
  parts: Map<string, THREE.Object3D[]>;
  basePositions: Map<THREE.Object3D, THREE.Vector3>;
  wheels: THREE.Object3D[];
  engineRig: AnimatedEngineRig;
  steeringWheel: THREE.Group;
  gaugeTexture: LiveGaugeClusterTexture;
  shellMeshes: THREE.Mesh[];
  originalMaterials: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
  setPaint: (option: PaintOption) => void;
  setWheelFinish: (hex: string, roughness: number) => void;
  setCaliperColor: (hex: string) => void;
  setLightsIntensity: (factor: number) => void;
  setXRayMode: (enabled: boolean) => void;
  applyExplode: (amount: number) => void;
  update4D: (timeSec: number) => void;
  dispose: () => void;
}

/**
 * Generates a high-resolution sculpted automotive body shell (64 x 28)
 * with authentic Porsche haunches, sloped hood, fastback flyline, and wheel-arch clearance.
 */
function createLoftedBodyGeometry(model: CarModel): THREE.BufferGeometry {
  const { length, width, height, wheelbase, wheelRadius } = model.dimensions;
  const { roofLine } = model.features;
  const halfL = length * 0.5;
  const halfW = width * 0.5;
  const halfWB = wheelbase * 0.5;

  const uSamples = 64;
  const vSamples = 28;

  const sideTop = (u: number): number => {
    if (roofLine === 'sedan-taycan') {
      if (u > 0.72) return THREE.MathUtils.lerp(0.68, 0.25, Math.pow((u - 0.72) / 0.28, 1.45));
      if (u > 0.32) return THREE.MathUtils.lerp(height * 0.96, 0.68, (u - 0.32) / 0.4);
      if (u > -0.38) return height * (0.99 - Math.pow(u * 1.1, 2) * 0.14);
      if (u > -0.86) return THREE.MathUtils.lerp(0.75, height * 0.93, (u + 0.86) / 0.48);
      return THREE.MathUtils.lerp(0.32, 0.75, (u + 1) / 0.14);
    }
    if (roofLine === 'targa-918') {
      if (u > 0.65) return THREE.MathUtils.lerp(0.56, 0.22, Math.pow((u - 0.65) / 0.35, 1.4));
      if (u > 0.22) return THREE.MathUtils.lerp(height * 0.99, 0.56, (u - 0.22) / 0.43);
      if (u > -0.22) return height * (1.0 - Math.pow(u * 1.25, 2) * 0.1);
      if (u > -0.82) return THREE.MathUtils.lerp(0.68, height * 0.88, (u + 0.82) / 0.6);
      return THREE.MathUtils.lerp(0.28, 0.68, (u + 1) / 0.18);
    }
    if (roofLine === 'mid-cayman') {
      if (u > 0.62) return THREE.MathUtils.lerp(0.64, 0.23, Math.pow((u - 0.62) / 0.38, 1.45));
      if (u > 0.2) return THREE.MathUtils.lerp(height * 0.99, 0.64, (u - 0.2) / 0.42);
      if (u > -0.34) return height * (1.0 - Math.pow((u + 0.05) * 1.25, 2) * 0.16);
      if (u > -0.84) return THREE.MathUtils.lerp(0.74, height * 0.91, (u + 0.84) / 0.5);
      return THREE.MathUtils.lerp(0.3, 0.74, (u + 1) / 0.16);
    }
    // Iconic 911 GT3 RS / Turbo S fastback flyline
    if (u > 0.64) return THREE.MathUtils.lerp(0.66, 0.24, Math.pow(Math.max(0, (u - 0.64) / 0.36), 1.48));
    if (u > 0.24) return THREE.MathUtils.lerp(height * 1.0, 0.66, (u - 0.24) / 0.4);
    if (u > -0.16) return height * (1.0 - Math.pow((u - 0.05) * 1.35, 2) * 0.09);
    if (u > -0.84) return THREE.MathUtils.lerp(0.79, height * 0.96, Math.pow(Math.max(0, (u + 0.84) / 0.68), 0.76));
    return THREE.MathUtils.lerp(0.32, 0.79, Math.max(0, (u + 1) / 0.16));
  };

  const widthAt = (u: number): number => {
    const frontBulge = Math.exp(-Math.pow((u - 0.55) * 4.5, 2)) * 0.11;
    const rearBulge = Math.exp(-Math.pow((u + 0.54) * 4.0, 2)) * 0.16;
    const waist = -Math.exp(-Math.pow(u * 2.8, 2)) * 0.055;
    const noseTaper = u > 0.78 ? 1 - Math.pow(Math.max(0, (u - 0.78) / 0.22), 1.9) * 0.26 : 1;
    const tailTaper = u < -0.82 ? 1 - Math.pow(Math.max(0, Math.abs(u + 0.82) / 0.18), 1.9) * 0.18 : 1;
    return halfW * (0.89 + frontBulge + rearBulge + waist) * noseTaper * tailTaper;
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= uSamples; i++) {
    const uNorm = i / uSamples;
    const u = uNorm * 2 - 1;
    const z = u * halfL;
    const topY = sideTop(u);
    const botY = 0.15 + Math.max(0, (Math.abs(u) - 0.82) * 0.36);

    // Sculpt smooth wheel-arch clearance cutout around front and rear axles
    const distF = Math.abs(z - halfWB);
    const distR = Math.abs(z + halfWB);
    const archR = wheelRadius * 1.14;
    let archLift = 0;
    if (distF < archR) {
      archLift = Math.sqrt(Math.max(0, archR * archR - distF * distF)) * 0.92;
    } else if (distR < archR) {
      archLift = Math.sqrt(Math.max(0, archR * archR - distR * distR)) * 0.94;
    }

    const wMax = widthAt(u);
    const shoulderY = THREE.MathUtils.lerp(botY, topY, 0.62);

    for (let j = 0; j <= vSamples; j++) {
      const vNorm = j / vSamples;
      const sideSign = Math.sign(vNorm - 0.5);
      const t = Math.abs(vNorm - 0.5) * 2;

      let x = 0;
      let y = 0;

      if (t < 0.4) {
        const s = Math.max(0, t / 0.4);
        const cabinTaper = u < 0.44 && u > -0.62 ? 0.72 : 0.86;
        x = sideSign * wMax * cabinTaper * Math.pow(s, 0.92);
        y = THREE.MathUtils.lerp(topY, shoulderY + 0.13, Math.pow(s, 1.9));
      } else if (t < 0.78) {
        const s = (t - 0.4) / 0.38;
        const flare = archLift > 0 ? 0.04 * (archLift / archR) : 0;
        x = sideSign * THREE.MathUtils.lerp(wMax * 0.75, wMax * (1.03 + flare), Math.sin(s * Math.PI * 0.62));
        y = THREE.MathUtils.lerp(shoulderY + 0.13, botY + 0.12 + archLift * 0.88, s);
      } else {
        const s = (t - 0.78) / 0.22;
        x = sideSign * THREE.MathUtils.lerp(wMax * 1.03, wMax * 0.8, s);
        y = THREE.MathUtils.lerp(botY + 0.12 + archLift * 0.88, Math.max(botY, 0.15 + archLift * 0.92), s);
      }

      // Signature Porsche front frog-eye fender ridge
      if (model.features.headlightStyle === 'round-911' && u > 0.5 && u < 0.92 && Math.abs(x) > wMax * 0.42 && y > 0.4) {
        y += 0.068 * Math.sin(((u - 0.5) / 0.42) * Math.PI) * Math.min(1, t * 1.3);
      }

      positions.push(Number.isFinite(x) ? x : 0, Number.isFinite(y) ? y : 0.2, Number.isFinite(z) ? z : 0);
      uvs.push(uNorm, vNorm);
    }
  }

  for (let i = 0; i < uSamples; i++) {
    for (let j = 0; j < vSamples; j++) {
      const a = i * (vSamples + 1) + j;
      const b = (i + 1) * (vSamples + 1) + j;
      const c = (i + 1) * (vSamples + 1) + (j + 1);
      const d = i * (vSamples + 1) + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a realistic cambered rear wing airfoil cross-section extruded across the car width.
 */
function createAirfoilGeometry(chord: number, thickness: number, span: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(chord * 0.35, thickness * 1.1, chord, thickness * 0.18);
  shape.quadraticCurveTo(chord * 0.45, -thickness * 0.42, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 2,
  });
  geo.translate(-chord * 0.5, 0, -span * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function buildPorscheCar(model: CarModel, isSoftwareGl = false): BuiltPorscheCar {
  const root = new THREE.Group();
  root.name = `porsche_${model.id}`;

  const mats = createCarMaterialSet({
    paintHex: model.id === 'gt4-rs' ? '#0071B9' : model.id === 'taycan-gt' ? '#332944' : '#C8CDD3',
    paintMetalness: model.id === 'gt4-rs' ? 0.48 : model.id === 'taycan-gt' ? 0.78 : 0.88,
    paintRoughness: 0.16,
    wheelHex: model.id === 'gt3rs' ? '#17181b' : model.id === '918-spyder' ? '#c8cdd4' : '#3a3e45',
    caliperHex: model.id === '918-spyder' ? '#A3E635' : model.id === 'gt3rs' ? '#D5001C' : '#EAB308',
    isSoftwareGl,
  });

  const parts = new Map<string, THREE.Object3D[]>();
  const basePositions = new Map<THREE.Object3D, THREE.Vector3>();
  const shellMeshes: THREE.Mesh[] = [];
  const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const extraDisposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];

  const registerPart = (partId: string, obj: THREE.Object3D) => {
    tagPart(obj, partId);
    const list = parts.get(partId) || [];
    list.push(obj);
    parts.set(partId, list);
    basePositions.set(obj, obj.position.clone());
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material === mats.paint || mesh.material === mats.carbon) {
          shellMeshes.push(mesh);
          originalMaterials.set(mesh, mesh.material);
        }
      }
    });
  };

  const { length, width, height, wheelbase, wheelRadius } = model.dimensions;
  const halfL = length * 0.5;
  const halfW = width * 0.5;
  const halfWB = wheelbase * 0.5;

  // 1. Primary sculpted high-res lofted body shell with wheel-arch cutouts
  const bodyGeo = createLoftedBodyGeometry(model);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.paint);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.name = 'body_shell';
  root.add(bodyMesh);
  registerPart('fenders', bodyMesh);

  // Dark inner wheel-well liners so empty space isn't visible behind rims
  const wellGeo = new THREE.CylinderGeometry(wheelRadius * 1.08, wheelRadius * 1.08, 0.34, 24, 1, false, 0, Math.PI);
  wellGeo.rotateZ(Math.PI / 2);
  wellGeo.rotateX(Math.PI / 2);
  const wellGroup = new THREE.Group();
  for (const zSign of [-1, 1]) {
    for (const xSign of [-1, 1]) {
      const liner = new THREE.Mesh(wellGeo, mats.darkTrim);
      liner.position.set(xSign * (halfW * 0.78), wheelRadius + 0.02, zSign * halfWB);
      wellGroup.add(liner);
    }
  }
  root.add(wellGroup);

  // 2. Carbon / Painted Hood with recessed radiator vents
  const hoodGroup = new THREE.Group();
  const hoodShape = new THREE.Shape();
  const hw = halfW * 0.58;
  hoodShape.moveTo(-hw, 0);
  hoodShape.lineTo(hw, 0);
  hoodShape.quadraticCurveTo(hw * 0.84, 0.94, 0, 1.06);
  hoodShape.quadraticCurveTo(-hw * 0.84, 0.94, -hw, 0);
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.01,
    bevelSegments: 3,
  });
  hoodGeo.rotateX(Math.PI / 2);
  const hoodMesh = new THREE.Mesh(hoodGeo, model.features.hasCarbonHood ? mats.carbon : mats.paint);
  hoodMesh.position.set(0, 0.75, 0.82);
  hoodMesh.rotation.x = 0.23;
  hoodMesh.castShadow = true;
  hoodGroup.add(hoodMesh);
  if (model.features.hasCarbonHood) {
    const ductGeo = new THREE.BoxGeometry(0.24, 0.045, 0.28);
    for (const dx of [-0.21, 0.21]) {
      const duct = new THREE.Mesh(ductGeo, mats.darkTrim);
      duct.position.set(dx, 0.7, 1.3);
      duct.rotation.x = 0.26;
      hoodGroup.add(duct);
    }
  }
  root.add(hoodGroup);
  registerPart('hood', hoodGroup);

  // 3. Sculpted Roof Panel
  const roofGroup = new THREE.Group();
  const roofGeo = new THREE.BoxGeometry(halfW * 1.12, 0.04, length * 0.27);
  const roofMesh = new THREE.Mesh(roofGeo, model.features.hasCarbonHood ? mats.carbon : mats.paint);
  roofMesh.position.set(0, height - 0.03, -0.16);
  roofMesh.castShadow = true;
  roofGroup.add(roofMesh);
  root.add(roofGroup);
  registerPart('roof', roofGroup);

  // 4. Windshield, Side Glazing & A/C Pillars
  const glassGroup = new THREE.Group();
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 1.2, 0.82), mats.glass);
  wind.position.set(0, height * 0.78, 0.65);
  wind.rotation.x = -0.96;
  glassGroup.add(wind);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 1.04, 0.92), mats.glass);
  rearGlass.position.set(0, height * 0.76, -0.96);
  rearGlass.rotation.x = 1.15;
  glassGroup.add(rearGlass);

  for (const sign of [-1, 1]) {
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.34), mats.glass);
    sideGlass.position.set(sign * (halfW * 0.74), height * 0.74, -0.16);
    sideGlass.rotation.y = sign * Math.PI * 0.5;
    sideGlass.rotation.z = sign * -0.05;
    glassGroup.add(sideGlass);

    // Gloss black A-pillars for crisp greenhouse read
    const aPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.84, 8), mats.darkTrim);
    aPillar.position.set(sign * (halfW * 0.62), height * 0.78, 0.64);
    aPillar.rotation.x = -0.96;
    aPillar.rotation.z = sign * 0.22;
    glassGroup.add(aPillar);
  }
  root.add(glassGroup);
  registerPart('glass', glassGroup);

  // 5. Doors, Aero Mirrors, Side Skirts & GT3 RS Decal
  const doorsGroup = new THREE.Group();
  for (const sign of [-1, 1]) {
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.06), mats.darkTrim);
    mirrorStem.position.set(sign * (halfW * 0.91), height * 0.62, 0.44);
    doorsGroup.add(mirrorStem);

    const mirrorCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 12).scale(1.1, 0.56, 0.85),
      model.features.hasCarbonHood ? mats.carbon : mats.paint
    );
    mirrorCap.position.set(sign * (halfW * 1.0), height * 0.64, 0.41);
    doorsGroup.add(mirrorCap);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, wheelbase * 0.82), mats.carbon);
    skirt.position.set(sign * (halfW * 0.94), 0.16, 0);
    doorsGroup.add(skirt);

    if (model.features.hasSideStripe && model.features.stripeLabel) {
      const stripeTex = createSideStripeTexture(model.features.stripeLabel);
      extraDisposables.push(stripeTex);
      const stripeMat = new THREE.MeshBasicMaterial({ map: stripeTex, transparent: true, side: THREE.DoubleSide });
      extraDisposables.push(stripeMat);
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.2), stripeMat);
      stripe.position.set(sign * (halfW * 0.995), 0.35, -0.06);
      stripe.rotation.y = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
      doorsGroup.add(stripe);
    }

    if (model.id === 'gt3rs' || model.id === 'gt4-rs') {
      // Iconic top front fender pressure-relief louver vents (4 blades per arch)
      for (let lv = 0; lv < 4; lv++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.032), mats.carbon);
        louver.position.set(sign * (halfW * 0.78), 0.79 - lv * 0.014, halfWB + 0.14 - lv * 0.055);
        louver.rotation.x = 0.25;
        louver.rotation.z = sign * -0.22;
        doorsGroup.add(louver);
      }
    }

    if (model.id === 'turbo-s') {
      // Widebody twin side intercooler intake housings with carbon horizontal vanes
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.34, 0.42), mats.darkTrim);
      frame.position.set(sign * (halfW * 0.99), 0.56, -0.78);
      doorsGroup.add(frame);
      for (let v = -1; v <= 1; v++) {
        const vane = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.38), mats.carbon);
        vane.position.set(sign * (halfW * 1.005), 0.56 + v * 0.08, -0.78);
        doorsGroup.add(vane);
      }
    }

    if (model.id === 'gt4-rs') {
      // Signature behind-window triangular carbon ram-air induction scoop
      const ramScoop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.44), mats.carbon);
      ramScoop.position.set(sign * (halfW * 0.78), height * 0.72, -0.52);
      ramScoop.rotation.y = sign * 0.1;
      doorsGroup.add(ramScoop);
      const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.04), mats.darkTrim);
      inlet.position.set(sign * (halfW * 0.8), height * 0.72, -0.31);
      doorsGroup.add(inlet);
    }

    if (model.id === '918-spyder') {
      // Dramatic sculptural flying buttresses & open-top carbon targa roll hoops
      const buttressCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.38, height * 0.92, -0.25),
        new THREE.Vector3(sign * 0.42, height * 0.8, -0.85),
        new THREE.Vector3(sign * 0.46, 0.62, -1.68),
      ]);
      const buttress = new THREE.Mesh(new THREE.TubeGeometry(buttressCurve, 22, 0.085, 10, false), mats.paint);
      buttress.scale.set(0.65, 1.0, 1.0);
      doorsGroup.add(buttress);
    }

    if (model.id === 'taycan-gt') {
      // Signature vertical front air-curtain cheek blades & flush charging port line
      const cheekBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.18), mats.carbon);
      cheekBlade.position.set(sign * (halfW * 0.94), 0.36, halfL - 0.34);
      doorsGroup.add(cheekBlade);
    }

    if (model.id === 'gt3rs') {
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.3, 0.36), mats.darkTrim);
      scoop.position.set(sign * (halfW * 0.96), 0.58, -0.78);
      doorsGroup.add(scoop);
    }
  }
  root.add(doorsGroup);
  registerPart('doors', doorsGroup);

  // 6. Front Aero Bumper, Splitter & Dive Planes
  const frontBumperGroup = new THREE.Group();
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.036, 0.44), mats.carbon);
  splitter.position.set(0, 0.135, halfL - 0.14);
  frontBumperGroup.add(splitter);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.74, 0.2, 0.09), mats.darkTrim);
  grille.position.set(0, 0.27, halfL - 0.05);
  frontBumperGroup.add(grille);

  for (const sign of [-1, 1]) {
    const canard = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.28), mats.carbon);
    canard.position.set(sign * (halfW * 0.95), 0.29, halfL - 0.28);
    canard.rotation.y = sign * 0.2;
    frontBumperGroup.add(canard);
  }
  root.add(frontBumperGroup);
  registerPart('front-bumper', frontBumperGroup);

  // 7. Rear Bumper & Venturi Diffuser Fins
  const rearBumperGroup = new THREE.Group();
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.15, 0.36), mats.carbon);
  diffuser.position.set(0, 0.19, -halfL + 0.12);
  rearBumperGroup.add(diffuser);
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.38), mats.darkTrim);
    fin.position.set(i * 0.18, 0.18, -halfL + 0.1);
    rearBumperGroup.add(fin);
  }
  root.add(rearBumperGroup);
  registerPart('rear-bumper', rearBumperGroup);

  // 8. Rear Wing with Carved Cambered Airfoil ExtrudeGeometry + 4D Active Aero Hook
  const wingGroup = new THREE.Group();
  let drsFlapRef: THREE.Object3D | null = null;
  const wingY =
    model.features.wingStyle === 'swan-neck'
      ? height + 0.09
      : model.features.wingStyle === 'gt4-swan'
        ? height + 0.0
        : model.features.wingStyle === 'taycan-weissach'
          ? height - 0.18
          : model.features.wingStyle === '918-active'
            ? 0.96
            : 0.98;
  const wingWidth = model.features.wingStyle === 'swan-neck' ? width * 1.04 : width * 0.88;
  const wingZ = -halfL + 0.17;

  const mainBlade = new THREE.Mesh(createAirfoilGeometry(0.32, 0.048, wingWidth), mats.carbon);
  mainBlade.position.set(0, wingY, wingZ);
  mainBlade.rotation.x = 0.1;
  mainBlade.castShadow = true;
  wingGroup.add(mainBlade);

  if (model.features.wingStyle === 'swan-neck' || model.features.wingStyle === 'gt4-swan') {
    const drs = new THREE.Mesh(createAirfoilGeometry(0.16, 0.028, wingWidth * 0.98), mats.carbon);
    drs.position.set(0, wingY + 0.095, wingZ - 0.1);
    drs.rotation.x = 0.22;
    wingGroup.add(drs);
    drsFlapRef = drs;

    for (const sign of [-1, 1]) {
      const endplate = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.3, 0.46),
        model.id === 'gt3rs' ? mats.accentRed : mats.carbon
      );
      endplate.position.set(sign * (wingWidth * 0.51), wingY + 0.03, wingZ - 0.02);
      wingGroup.add(endplate);

      const pylonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.34, 0.72, wingZ + 0.28),
        new THREE.Vector3(sign * 0.34, wingY + 0.17, wingZ + 0.18),
        new THREE.Vector3(sign * 0.34, wingY + 0.05, wingZ + 0.02),
      ]);
      const pylon = new THREE.Mesh(new THREE.TubeGeometry(pylonCurve, 18, 0.024, 10, false), mats.darkTrim);
      wingGroup.add(pylon);
    }
  } else {
    drsFlapRef = mainBlade;
    for (const sign of [-1, 1]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.18), mats.darkTrim);
      pylon.position.set(sign * 0.42, wingY - 0.11, wingZ + 0.06);
      wingGroup.add(pylon);
    }
  }
  root.add(wingGroup);
  registerPart('rear-wing', wingGroup);

  // 9. Recessed Headlights & Signature Full-Width Light Bar
  const lightsGroup = new THREE.Group();
  for (const sign of [-1, 1]) {
    if (model.features.headlightStyle === 'round-911') {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.1, 28), mats.darkTrim);
      bezel.rotation.x = Math.PI * 0.34;
      bezel.position.set(sign * (halfW * 0.68), 0.64, halfL - 0.42);
      lightsGroup.add(bezel);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 12, 28), mats.headlightLed);
      ring.rotation.x = -0.52;
      ring.position.set(sign * (halfW * 0.68), 0.66, halfL - 0.37);
      lightsGroup.add(ring);

      for (const [ox, oy] of [[-0.042, 0.042], [0.042, 0.042], [-0.042, -0.042], [0.042, -0.042]]) {
        const pt = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), mats.headlightLed);
        pt.position.set(sign * (halfW * 0.68) + ox, 0.66 + oy, halfL - 0.35);
        lightsGroup.add(pt);
      }
    } else if (model.features.headlightStyle === 'taycan-4pt') {
      // Signature floating 4-point horizontal matrix blades
      for (const [ox, oy] of [[-0.09, 0.032], [0.09, 0.032], [-0.09, -0.032], [0.09, -0.032]]) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.05), mats.headlightLed);
        led.position.set(sign * (halfW * 0.68) + ox, 0.56 + oy, halfL - 0.28);
        lightsGroup.add(led);
      }
    } else {
      // 918 Spyder quad cluster pod
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.14), mats.darkTrim);
      pod.position.set(sign * (halfW * 0.68), 0.52, halfL - 0.34);
      lightsGroup.add(pod);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.05), mats.headlightLed);
      bar.position.set(sign * (halfW * 0.68), 0.535, halfL - 0.28);
      lightsGroup.add(bar);
    }
  }
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.036, 0.048), mats.taillightLed);
  lightBar.position.set(0, 0.69, -halfL + 0.05);
  lightsGroup.add(lightBar);

  // Taycan underfloor cyan energy accent strip
  const evPulseGlow =
    model.id === 'taycan-gt'
      ? new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6 })
      : null;
  if (evPulseGlow) {
    extraDisposables.push(evPulseGlow);
    for (const sign of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, wheelbase * 0.72), evPulseGlow);
      strip.position.set(sign * (halfW * 0.92), 0.14, 0);
      lightsGroup.add(strip);
    }
  }

  // 918 top-exit exhaust amber heat glow rings
  const thermalGlow =
    model.id === '918-spyder'
      ? new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.55 })
      : null;
  if (thermalGlow) {
    extraDisposables.push(thermalGlow);
    for (const sign of [-1, 1]) {
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.068, 20), thermalGlow);
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(sign * 0.28, 0.945, -0.78);
      lightsGroup.add(halo);
    }
  }

  root.add(lightsGroup);
  registerPart('lights', lightsGroup);

  // 10. Chassis Floor Pan & Coilover Suspension
  const chassisGroup = new THREE.Group();
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.055, wheelbase * 1.18), mats.darkTrim);
  floorPan.position.set(0, 0.19, 0);
  chassisGroup.add(floorPan);
  root.add(chassisGroup);
  registerPart('chassis', chassisGroup);

  const suspensionGroup = new THREE.Group();
  const coilGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.28, 12);
  for (const zSign of [-1, 1]) {
    for (const xSign of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.06), mats.brushedAlu);
      arm.position.set(xSign * (halfW * 0.62), wheelRadius - 0.08, zSign * halfWB);
      suspensionGroup.add(arm);

      const spring = new THREE.Mesh(coilGeo, mats.accentRed);
      spring.position.set(xSign * (halfW * 0.66), wheelRadius + 0.08, zSign * halfWB);
      suspensionGroup.add(spring);
    }
  }
  root.add(suspensionGroup);
  registerPart('suspension', suspensionGroup);

  // 11. Wheels & Ceramic Brakes
  const wheels: THREE.Object3D[] = [];
  const wheelGroupAll = new THREE.Group();
  const brakeGroupAll = new THREE.Group();
  const wheelConfigs = [
    { z: halfWB, x: halfW * 0.91, isFront: true, isLeft: true, width: 0.265 },
    { z: halfWB, x: -halfW * 0.91, isFront: true, isLeft: false, width: 0.265 },
    { z: -halfWB, x: halfW * 0.93, isFront: false, isLeft: true, width: 0.315 },
    { z: -halfWB, x: -halfW * 0.93, isFront: false, isLeft: false, width: 0.315 },
  ];
  wheelConfigs.forEach((wc) => {
    const { wheelGroup, brakeGroup } = buildWheelAssembly(mats, wheelRadius, wc.width, wc.isFront, wc.isLeft, 10);
    wheelGroup.position.set(wc.x, wheelRadius, wc.z);
    brakeGroup.position.set(wc.x, wheelRadius, wc.z);
    wheelGroupAll.add(wheelGroup);
    brakeGroupAll.add(brakeGroup);
    wheels.push(wheelGroup);
  });
  root.add(wheelGroupAll);
  root.add(brakeGroupAll);
  registerPart('wheels', wheelGroupAll);
  registerPart('brakes', brakeGroupAll);

  // 12. Hollow-Bore Exhaust Tips
  const exhaustGroup = new THREE.Group();
  const pipeMat = mats.chrome;
  if (model.features.exhaustStyle === 'top-exit-918') {
    for (const sign of [-1, 1]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.16, 20, 1, true), pipeMat);
      pipe.position.set(sign * 0.28, 0.86, -0.78);
      exhaustGroup.add(pipe);
    }
  } else if (model.features.exhaustStyle === 'quad-turbo') {
    for (const x of [-0.54, -0.42, 0.42, 0.54]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 18, 1, true).rotateX(Math.PI / 2), pipeMat);
      pipe.position.set(x, 0.24, -halfL + 0.02);
      exhaustGroup.add(pipe);
    }
  } else if (model.features.exhaustStyle === 'center-twin') {
    for (const x of [-0.075, 0.075]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 18, 1, true).rotateX(Math.PI / 2), pipeMat);
      pipe.position.set(x, 0.23, -halfL + 0.02);
      exhaustGroup.add(pipe);
    }
  }
  root.add(exhaustGroup);
  registerPart('exhaust', exhaustGroup);

  // 13. Powertrain & Gearbox
  const engineZ =
    model.powertrainType === 'ev-dual'
      ? 0
      : model.powertrainType === 'flat6-mid' || model.powertrainType === 'v8-hybrid'
        ? -0.78
        : -halfL + 0.92;
  const engineRig = buildPowertrain(model.powertrainType, mats, engineZ);
  root.add(engineRig.group);
  registerPart('engine', engineRig.group);

  const gearbox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.42), mats.brushedAlu);
  gearbox.position.set(0, 0.3, model.powertrainType === 'ev-dual' ? -1.4 : engineZ - 0.52);
  root.add(gearbox);
  registerPart('gearbox', gearbox);

  // 14. Interior Cockpit & Seats
  const interior = buildInterior(mats, model.shortName, model.id === 'gt3rs' || model.id === 'gt4-rs', wheelbase);
  root.add(interior.group);
  const seatsObj = interior.group.getObjectByName('interior_seats');
  const cockpitObj = interior.group.getObjectByName('interior_cockpit');
  if (seatsObj) registerPart('interior-seats', seatsObj);
  if (cockpitObj) registerPart('interior-cockpit', cockpitObj);

  const applyExplode = (amount: number) => {
    ANATOMY_PARTS.forEach((spec) => {
      const objs = parts.get(spec.id);
      if (!objs) return;
      objs.forEach((obj) => {
        const base = basePositions.get(obj);
        if (!base) return;
        obj.position.set(
          base.x + spec.explodeVec[0] * amount,
          base.y + spec.explodeVec[1] * amount,
          base.z + spec.explodeVec[2] * amount
        );
      });
    });
  };

  const setXRayMode = (enabled: boolean) => {
    shellMeshes.forEach((mesh) => {
      if (enabled) {
        mesh.material = mats.xrayShell;
      } else {
        const orig = originalMaterials.get(mesh);
        if (orig) mesh.material = orig;
      }
    });
  };

  return {
    root,
    model,
    mats,
    parts,
    basePositions,
    wheels,
    engineRig,
    steeringWheel: interior.steeringWheel,
    gaugeTexture: interior.gaugeTexture,
    shellMeshes,
    originalMaterials,
    setPaint: (option: PaintOption) => {
      mats.paint.color.set(option.hex);
      mats.paint.metalness = option.metalness;
      mats.paint.roughness = option.roughness;
      mats.paint.iridescence = option.iridescence ?? 0;
    },
    setWheelFinish: (hex: string, roughness: number) => {
      mats.wheel.color.set(hex);
      mats.wheel.roughness = roughness;
    },
    setCaliperColor: (hex: string) => {
      mats.caliper.color.set(hex);
    },
    setLightsIntensity: (factor: number) => {
      mats.headlightLed.emissiveIntensity = 1.8 + factor * 2.5;
      mats.taillightLed.emissiveIntensity = 2.0 + factor * 2.6;
    },
    setXRayMode,
    applyExplode,
    update4D: (timeSec: number) => {
      // Dynamic 4D living aero actuation (DRS wing flap / adaptive Turbo wing / 918 active bridge)
      if (drsFlapRef) {
        drsFlapRef.rotation.x = 0.14 + Math.sin(timeSec * 1.1) * 0.16;
      }
      // Subtle suspension aero breathing
      root.position.y = Math.sin(timeSec * 1.4) * 0.008;
      // Breathing light signature
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 2.2);
      mats.taillightLed.emissiveIntensity = 1.9 + pulse * 0.9;
      if (evPulseGlow) {
        evPulseGlow.opacity = 0.32 + pulse * 0.52;
      }
      if (thermalGlow) {
        thermalGlow.opacity = 0.3 + pulse * 0.5;
      }
    },
    dispose: () => {
      extraDisposables.forEach((d) => d.dispose());
      interior.gaugeTexture.dispose();
      mats.dispose();
      root.traverse((child) => {
        const m = child as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
    },
  };
}
