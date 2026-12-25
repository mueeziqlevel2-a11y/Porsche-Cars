import * as THREE from 'three';
import { PowertrainType } from '../../../data/cars';
import { CarMaterialSet } from '../materials/carMaterials';
import { createInfotainmentTexture, LiveGaugeClusterTexture } from '../materials/proceduralTextures';

export interface AnimatedEngineRig {
  group: THREE.Group;
  pistons: Array<{ mesh: THREE.Object3D; bank: number; phase: number; baseX: number; baseY: number }>;
  crankshaft: THREE.Object3D | null;
  turbos: THREE.Object3D[];
  currentParticles: THREE.Points | null;
  intakeParticles: THREE.Points | null;
  exhaustParticles: THREE.Points | null;
  batteryCells: THREE.InstancedMesh | null;
  gaugeTexture?: LiveGaugeClusterTexture;
}

export function tagPart(obj: THREE.Object3D, partId: string) {
  obj.userData.partId = partId;
  obj.traverse((child) => {
    child.userData.partId = partId;
  });
}

export function buildWheelAssembly(
  mats: CarMaterialSet,
  radius: number,
  width: number,
  isFront: boolean,
  isLeft: boolean,
  spokeCount = 10
): { wheelGroup: THREE.Group; brakeGroup: THREE.Group } {
  const wheelGroup = new THREE.Group();
  wheelGroup.name = `wheel_${isFront ? 'f' : 'r'}_${isLeft ? 'l' : 'r'}`;

  // Tyre outer profile using LatheGeometry
  const innerR = radius * 0.67;
  const hw = width * 0.5;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -hw * 0.92),
    new THREE.Vector2(radius * 0.94, -hw),
    new THREE.Vector2(radius, -hw * 0.82),
    new THREE.Vector2(radius, hw * 0.82),
    new THREE.Vector2(radius * 0.94, hw),
    new THREE.Vector2(innerR, hw * 0.92),
  ];
  const tyreGeo = new THREE.LatheGeometry(pts, 36);
  tyreGeo.rotateZ(Math.PI / 2);
  const tyreMesh = new THREE.Mesh(tyreGeo, mats.rubber);
  tyreMesh.castShadow = true;
  tyreMesh.receiveShadow = true;
  wheelGroup.add(tyreMesh);

  // Sidewall lettering ring
  const sideGeo = new THREE.RingGeometry(innerR * 1.02, radius * 0.95, 36);
  const sideMesh = new THREE.Mesh(sideGeo, mats.tyreSidewall);
  sideMesh.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
  sideMesh.position.x = (isLeft ? 1 : -1) * (hw * 0.97);
  wheelGroup.add(sideMesh);

  // Forged rim barrel
  const barrelGeo = new THREE.CylinderGeometry(innerR, innerR * 0.98, width * 0.86, 32, 1, true);
  barrelGeo.rotateZ(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, mats.wheel);
  wheelGroup.add(barrel);

  // Rim outer lip
  const lipGeo = new THREE.TorusGeometry(innerR, 0.012, 12, 36);
  lipGeo.rotateY(Math.PI / 2);
  const lip = new THREE.Mesh(lipGeo, mats.wheel);
  lip.position.x = (isLeft ? 1 : -1) * (hw * 0.78);
  wheelGroup.add(lip);

  // Forged Y-spokes
  const spokeGroup = new THREE.Group();
  const faceX = (isLeft ? 1 : -1) * (hw * 0.62);
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeGeo = new THREE.BoxGeometry(0.018, innerR * 0.92, 0.018);
    const spoke = new THREE.Mesh(spokeGeo, mats.wheel);
    spoke.position.x = faceX;
    spoke.position.y = Math.cos(angle) * innerR * 0.48;
    spoke.position.z = Math.sin(angle) * innerR * 0.48;
    spoke.rotation.x = -angle + (i % 2 === 0 ? 0.12 : -0.12);
    spokeGroup.add(spoke);
  }
  wheelGroup.add(spokeGroup);

  // Center-lock nut
  const hubGeo = new THREE.CylinderGeometry(0.056, 0.064, 0.055, 18);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.wheel);
  hub.position.x = (isLeft ? 1 : -1) * (hw * 0.56);
  wheelGroup.add(hub);

  const lockNutGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.025, 6);
  lockNutGeo.rotateZ(Math.PI / 2);
  const lockNut = new THREE.Mesh(lockNutGeo, mats.accentRed);
  lockNut.position.x = (isLeft ? 1 : -1) * (hw * 0.78);
  wheelGroup.add(lockNut);

  // Brake assembly (does not spin with tire)
  const brakeGroup = new THREE.Group();
  brakeGroup.name = `brake_${isFront ? 'f' : 'r'}_${isLeft ? 'l' : 'r'}`;

  const discR = innerR * 0.78;
  const discGeo = new THREE.CylinderGeometry(discR, discR, 0.03, 32);
  discGeo.rotateZ(Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, mats.brakeDisc);
  disc.position.x = (isLeft ? 1 : -1) * (hw * 0.16);
  brakeGroup.add(disc);

  const caliperGeo = new THREE.BoxGeometry(0.065, discR * 0.92, discR * 0.5);
  const caliper = new THREE.Mesh(caliperGeo, mats.caliper);
  caliper.position.x = (isLeft ? 1 : -1) * (hw * 0.2);
  caliper.position.z = isFront ? -discR * 0.62 : discR * 0.62;
  caliper.position.y = discR * 0.18;
  brakeGroup.add(caliper);

  tagPart(wheelGroup, 'wheels');
  tagPart(brakeGroup, 'brakes');

  return { wheelGroup, brakeGroup };
}

export function buildPowertrain(
  type: PowertrainType,
  mats: CarMaterialSet,
  zOffset: number
): AnimatedEngineRig {
  const group = new THREE.Group();
  group.name = 'powertrain_core';
  group.position.set(0, 0.36, zOffset);

  const rig: AnimatedEngineRig = {
    group,
    pistons: [],
    crankshaft: null,
    turbos: [],
    currentParticles: null,
    intakeParticles: null,
    exhaustParticles: null,
    batteryCells: null,
  };

  if (type === 'ev-dual') {
    // Front & Rear e-motors with copper windings
    const buildMotor = (z: number, label: string) => {
      const m = new THREE.Group();
      m.name = label;
      m.position.set(0, 0, z);
      const housing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.44, 24).rotateZ(Math.PI / 2),
        mats.brushedAlu
      );
      m.add(housing);
      const stator = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.48, 24).rotateZ(Math.PI / 2),
        mats.copper
      );
      m.add(stator);
      const inverter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.24), mats.darkTrim);
      inverter.position.y = 0.2;
      m.add(inverter);
      return m;
    };

    group.add(buildMotor(1.42, 'front_motor'));
    group.add(buildMotor(-1.38, 'rear_motor'));

    // 800V Battery InstancedMesh grid under floor
    const cellGeo = new THREE.BoxGeometry(0.13, 0.085, 0.2);
    const cellMat = new THREE.MeshStandardMaterial({
      color: '#1b3a2c',
      emissive: '#10b981',
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.45,
    });
    const cols = 8;
    const rows = 10;
    const cells = new THREE.InstancedMesh(cellGeo, cellMat, cols * rows);
    cells.name = 'battery_800v_grid';
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        dummy.position.set((x - (cols - 1) / 2) * 0.155, -0.15, (z - (rows - 1) / 2) * 0.22);
        dummy.updateMatrix();
        cells.setMatrixAt(idx++, dummy.matrix);
      }
    }
    cells.instanceMatrix.needsUpdate = true;
    cells.computeBoundingSphere();
    group.add(cells);
    rig.batteryCells = cells;

    // High-voltage orange cables
    for (const side of [-0.26, 0.26]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side, 0.06, 1.35),
        new THREE.Vector3(side, -0.08, 0.7),
        new THREE.Vector3(side, -0.08, -0.7),
        new THREE.Vector3(side, 0.06, -1.32),
      ]);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8, false), mats.hvOrange);
      group.add(cable);
    }

    // Current flow particles
    const pCount = 90;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (i % 2 === 0 ? -0.26 : 0.26) + (Math.random() - 0.5) * 0.06;
      pPos[i * 3 + 1] = -0.05 + (Math.random() - 0.5) * 0.06;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#38bdf8',
      size: 0.05,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(pGeo, pMat);
    group.add(pts);
    rig.currentParticles = pts;

    tagPart(group, 'engine');
    return rig;
  }

  // ICE or Hybrid Boxer / V8 Engine
  const isV8 = type === 'v8-hybrid';
  const bankCount = isV8 ? 4 : 3;
  const firingOrder = isV8 ? [0, 3, 2, 1, 4, 7, 6, 5] : [0, 5, 1, 3, 2, 4];

  // Crankcase
  const blockGeo = new THREE.BoxGeometry(isV8 ? 0.42 : 0.34, 0.28, isV8 ? 0.72 : 0.62);
  const block = new THREE.Mesh(blockGeo, mats.brushedAlu);
  group.add(block);

  // Crankshaft
  const crank = new THREE.Group();
  const mainShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, isV8 ? 0.8 : 0.68, 16).rotateX(Math.PI / 2),
    mats.chrome
  );
  crank.add(mainShaft);
  group.add(crank);
  rig.crankshaft = crank;

  // Valve covers / cylinder banks
  const cylGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.09, 16);
  const pistonMat = new THREE.MeshStandardMaterial({ color: '#c8ced6', metalness: 0.92, roughness: 0.2 });
  const rodMat = new THREE.MeshStandardMaterial({ color: '#454a52', metalness: 0.85, roughness: 0.3 });

  for (let bank = 0; bank < 2; bank++) {
    const sign = bank === 0 ? -1 : 1;
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, isV8 ? 0.22 : 0.16, isV8 ? 0.66 : 0.56),
      mats.accentRed
    );
    if (isV8) {
      cover.position.set(sign * 0.26, 0.19, 0);
      cover.rotation.z = sign * -0.78;
    } else {
      cover.position.set(sign * 0.32, 0.02, 0);
    }
    group.add(cover);

    // Individual pistons + rods
    for (let i = 0; i < bankCount; i++) {
      const z = (i - (bankCount - 1) / 2) * 0.165;
      const pGroup = new THREE.Group();
      const piston = new THREE.Mesh(cylGeo, pistonMat);
      piston.rotation.z = isV8 ? sign * -0.78 : Math.PI / 2;
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.024), rodMat);
      rod.position.x = -sign * 0.08;
      pGroup.add(piston);
      pGroup.add(rod);

      const baseX = isV8 ? sign * 0.2 : sign * 0.24;
      const baseY = isV8 ? 0.14 : 0.02;
      pGroup.position.set(baseX, baseY, z);
      group.add(pGroup);

      rig.pistons.push({
        mesh: pGroup,
        bank: sign,
        phase: (firingOrder[bank * bankCount + i] / (bankCount * 2)) * Math.PI * 2,
        baseX,
        baseY,
      });
    }
  }

  // Intake plenum & throttle bodies on top
  const plenum = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.52), mats.carbon);
  plenum.position.set(0, 0.26, 0);
  group.add(plenum);

  // Exhaust headers
  for (const sign of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.32, -0.04, 0.18),
      new THREE.Vector3(sign * 0.42, -0.14, 0.0),
      new THREE.Vector3(sign * 0.36, -0.16, -0.28),
      new THREE.Vector3(sign * 0.14, -0.12, -0.52),
    ]);
    const header = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.026, 8, false), mats.copper);
    group.add(header);
  }

  // Twin turbos for Turbo S
  if (type === 'flat6-tt') {
    for (const sign of [-1, 1]) {
      const turbo = new THREE.Group();
      turbo.position.set(sign * 0.36, -0.06, -0.34);
      const housing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.036, 12, 20), mats.brushedAlu);
      turbo.add(housing);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.05, 10).rotateX(Math.PI / 2), mats.chrome);
      turbo.add(wheel);
      group.add(turbo);
      rig.turbos.push(wheel);
    }
  }

  // Hybrid front motor for 918 Spyder
  if (type === 'v8-hybrid') {
    const frontMotor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.36, 20).rotateZ(Math.PI / 2),
      mats.copper
    );
    frontMotor.position.set(0, -0.02, 2.25);
    group.add(frontMotor);
  }

  // Intake (blue) & Exhaust (orange) particle streams
  const makeStream = (color: string, count: number, zBase: number, yBase: number) => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.45;
      arr[i * 3 + 1] = yBase + (Math.random() - 0.5) * 0.14;
      arr[i * 3 + 2] = zBase + (Math.random() - 0.5) * 0.65;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size: 0.035,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Points(geo, mat);
  };

  rig.intakeParticles = makeStream('#38bdf8', 48, 0.2, 0.36);
  rig.exhaustParticles = makeStream('#fb923c', 48, -0.6, -0.08);
  group.add(rig.intakeParticles);
  group.add(rig.exhaustParticles);

  tagPart(group, 'engine');
  return rig;
}

export function buildInterior(
  mats: CarMaterialSet,
  modelName: string,
  hasRollCage: boolean,
  wheelbase: number
): { group: THREE.Group; steeringWheel: THREE.Group; gaugeTexture: LiveGaugeClusterTexture } {
  const group = new THREE.Group();
  group.name = 'interior_group';

  const seatGroup = new THREE.Group();
  seatGroup.name = 'interior_seats';
  const buildBucketSeat = (x: number) => {
    const s = new THREE.Group();
    s.position.set(x, 0.32, -0.08);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.48), mats.alcantara);
    s.add(cushion);

    const bolsterL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.44), mats.leather);
    bolsterL.position.set(-0.21, 0.08, 0);
    s.add(bolsterL);
    const bolsterR = bolsterL.clone();
    bolsterR.position.x = 0.21;
    s.add(bolsterR);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.1), mats.carbon);
    back.position.set(0, 0.36, -0.24);
    back.rotation.x = -0.24;
    s.add(back);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.06), mats.alcantara);
    pad.position.set(0, 0.34, -0.18);
    pad.rotation.x = -0.24;
    s.add(pad);

    // Harness slots
    const slotGeo = new THREE.BoxGeometry(0.065, 0.04, 0.14);
    for (const sx of [-0.09, 0.09]) {
      const slot = new THREE.Mesh(slotGeo, mats.accentRed);
      slot.position.set(sx, 0.56, -0.22);
      slot.rotation.x = -0.24;
      s.add(slot);
    }

    return s;
  };
  seatGroup.add(buildBucketSeat(-0.37));
  seatGroup.add(buildBucketSeat(0.37));
  tagPart(seatGroup, 'interior-seats');
  group.add(seatGroup);

  const cockpitGroup = new THREE.Group();
  cockpitGroup.name = 'interior_cockpit';

  // Curved Dashboard
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.26, 0.42), mats.leather);
  dash.position.set(0, 0.68, 0.62);
  cockpitGroup.add(dash);

  // Center console + PDK selector
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 1.02), mats.carbon);
  consoleBox.position.set(0, 0.36, 0.14);
  cockpitGroup.add(consoleBox);

  const pdk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.07), mats.accentRed);
  pdk.position.set(0, 0.52, 0.22);
  cockpitGroup.add(pdk);

  // Sport Chrono clock on dash center
  const chrono = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.05, 20), mats.accentRed);
  chrono.rotation.x = Math.PI / 2.2;
  chrono.position.set(0, 0.84, 0.64);
  cockpitGroup.add(chrono);

  // Live 5-dial gauge cluster
  const gaugeTexture = new LiveGaugeClusterTexture();
  const gaugeMat = new THREE.MeshStandardMaterial({
    map: gaugeTexture.texture,
    emissive: '#ffffff',
    emissiveMap: gaugeTexture.texture,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const gaugePanel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.15), gaugeMat);
  gaugePanel.position.set(-0.37, 0.72, 0.4);
  gaugePanel.rotation.y = Math.PI;
  cockpitGroup.add(gaugePanel);

  // Infotainment PCM screen
  const infoTex = createInfotainmentTexture(modelName);
  const infoMat = new THREE.MeshStandardMaterial({
    map: infoTex,
    emissive: '#ffffff',
    emissiveMap: infoTex,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });
  const infoScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.17), infoMat);
  infoScreen.position.set(0, 0.69, 0.4);
  infoScreen.rotation.y = Math.PI;
  cockpitGroup.add(infoScreen);

  // Steering wheel (interactive X tracking)
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.37, 0.65, 0.29);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.019, 14, 32), mats.alcantara);
  steeringWheel.add(rim);
  const marker12 = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 10, 8, 0.22), mats.accentRed);
  marker12.rotation.z = Math.PI / 2 - 0.11;
  steeringWheel.add(marker12);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 18).rotateX(Math.PI / 2), mats.leather);
  steeringWheel.add(hub);
  for (const ang of [Math.PI, Math.PI * 1.5, Math.PI * 2]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.13, 0.018), mats.brushedAlu);
    spoke.rotation.z = ang;
    spoke.position.x = Math.sin(ang) * 0.07;
    spoke.position.y = -Math.cos(ang) * 0.07;
    steeringWheel.add(spoke);
  }
  steeringWheel.rotation.x = -0.22;
  cockpitGroup.add(steeringWheel);

  // Ambient LED strip across dash
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.012, 0.014),
    new THREE.MeshBasicMaterial({ color: '#D5001C' })
  );
  ledStrip.position.set(0, 0.62, 0.41);
  cockpitGroup.add(ledStrip);

  // Optional roll cage for GT3 RS / GT4 RS
  if (hasRollCage) {
    const cageCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.22, -0.35),
      new THREE.Vector3(-0.54, 0.96, -0.52),
      new THREE.Vector3(-0.48, 0.92, -wheelbase * 0.42),
      new THREE.Vector3(-0.48, 0.36, -wheelbase * 0.52),
    ]);
    const cageCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.56, 0.22, -0.35),
      new THREE.Vector3(0.54, 0.96, -0.52),
      new THREE.Vector3(0.48, 0.92, -wheelbase * 0.42),
      new THREE.Vector3(0.48, 0.36, -wheelbase * 0.52),
    ]);
    cockpitGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cageCurveL, 20, 0.022, 8, false), mats.accentRed));
    cockpitGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cageCurveR, 20, 0.022, 8, false), mats.accentRed));
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.06, 10).rotateZ(Math.PI / 2), mats.accentRed);
    crossBar.position.set(0, 0.72, -0.49);
    cockpitGroup.add(crossBar);
  }

  tagPart(cockpitGroup, 'interior-cockpit');
  group.add(cockpitGroup);

  return { group, steeringWheel, gaugeTexture };
}
