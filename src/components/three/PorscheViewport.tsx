import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ANATOMY_PARTS, CarModel, PaintOption } from '../../data/cars';
import { buildPorscheCar, BuiltPorscheCar } from './cars/buildPorscheCar';
import {
  createBlueprintGridTexture,
  createContactShadowTexture,
  createStudioFloorTexture,
} from './materials/proceduralTextures';
import { detectSoftwareGl, scheduleAfterDraw } from './utils/isSoftwareGl';

export type AnatomyMode = 'exterior' | 'xray' | 'exploded' | 'engine' | 'interior' | 'cutaway';

export interface PorscheViewportHandle {
  capturePng: () => string | null;
  focusPart: (partId: string | null) => void;
  resetCamera: () => void;
  loadGlbFile: (file: File) => void;
}

interface PorscheViewportProps {
  car: CarModel;
  sceneKind: 'hero' | 'selector' | 'anatomy' | 'configurator';
  anatomyMode?: AnatomyMode;
  explodeAmount?: number;
  rpm?: number;
  cutawayAxis?: 'z' | 'y';
  cutawayPos?: number;
  paintOption?: PaintOption;
  wheelFinish?: { hex: string; roughness: number };
  caliperHex?: string;
  cameraView?: 'exterior' | 'interior';
  scrollProgress?: number;
  photoMode?: boolean;
  isolatedPartId?: string | null;
  onHoverPart?: (partId: string | null) => void;
  onSelectPart?: (partId: string | null) => void;
  onReady?: () => void;
  className?: string;
}

const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpColor = new THREE.Color();

export const PorscheViewport = forwardRef<PorscheViewportHandle, PorscheViewportProps>(
  (
    {
      car,
      sceneKind,
      anatomyMode = 'exterior',
      explodeAmount = 0,
      rpm = 1200,
      cutawayAxis = 'z',
      cutawayPos = 1,
      paintOption,
      wheelFinish,
      caliperHex,
      cameraView = 'exterior',
      scrollProgress = 0,
      photoMode = false,
      isolatedPartId = null,
      onHoverPart,
      onSelectPart,
      onReady,
      className = '',
    },
    ref
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [webglFailed, setWebglFailed] = useState(false);

    const stateRef = useRef({
      car,
      sceneKind,
      anatomyMode,
      explodeAmount,
      rpm,
      cutawayAxis,
      cutawayPos,
      paintOption,
      wheelFinish,
      caliperHex,
      cameraView,
      scrollProgress,
      photoMode,
      isolatedPartId,
      onHoverPart,
      onSelectPart,
      onReady,
    });

    stateRef.current = {
      car,
      sceneKind,
      anatomyMode,
      explodeAmount,
      rpm,
      cutawayAxis,
      cutawayPos,
      paintOption,
      wheelFinish,
      caliperHex,
      cameraView,
      scrollProgress,
      photoMode,
      isolatedPartId,
      onHoverPart,
      onSelectPart,
      onReady,
    };

    const internalRef = useRef<{
      renderer: THREE.WebGLRenderer | null;
      scene: THREE.Scene | null;
      camera: THREE.PerspectiveCamera | null;
      controls: OrbitControls | null;
      builtCar: BuiltPorscheCar | null;
      camGoal: THREE.Vector3 | null;
      targetGoal: THREE.Vector3 | null;
      targetPaint: THREE.Color | null;
    }>({
      renderer: null,
      scene: null,
      camera: null,
      controls: null,
      builtCar: null,
      camGoal: null,
      targetGoal: null,
      targetPaint: null,
    });

    useImperativeHandle(ref, () => ({
      capturePng: () => {
        const { renderer, scene, camera } = internalRef.current;
        if (!renderer || !scene || !camera) return null;
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      },
      focusPart: (partId: string | null) => {
        if (!partId) {
          internalRef.current.camGoal = new THREE.Vector3(4.2, 1.85, 4.6);
          internalRef.current.targetGoal = new THREE.Vector3(0, 0.58, 0);
          return;
        }
        const spec = ANATOMY_PARTS.find((p) => p.id === partId);
        if (!spec) return;
        const bc = internalRef.current.builtCar;
        const objs = bc?.parts.get(partId);
        if (objs && objs.length > 0) {
          const box = new THREE.Box3().setFromObject(objs[0]);
          const center = box.getCenter(new THREE.Vector3());
          internalRef.current.targetGoal = center.clone();
          internalRef.current.camGoal = center.clone().add(new THREE.Vector3(2.2, 1.1, 2.5));
        }
      },
      resetCamera: () => {
        internalRef.current.camGoal = new THREE.Vector3(4.2, 1.7, 4.7);
        internalRef.current.targetGoal = new THREE.Vector3(0, 0.56, 0);
      },
      loadGlbFile: (file: File) => {
        const inst = internalRef.current;
        if (!inst.scene) return;
        const url = URL.createObjectURL(file);
        const loader = new GLTFLoader();
        loader.load(
          url,
          (gltf) => {
            URL.revokeObjectURL(url);
            if (!inst.scene) return;
            const prev = inst.scene.getObjectByName('uploaded_glb_car');
            if (prev) inst.scene.remove(prev);
            if (inst.builtCar) inst.builtCar.root.visible = false;

            const glbRoot = gltf.scene;
            glbRoot.name = 'uploaded_glb_car';
            const box = new THREE.Box3().setFromObject(glbRoot);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = stateRef.current.car.dimensions.length / maxDim;
            glbRoot.scale.setScalar(scale);
            const scaledBox = new THREE.Box3().setFromObject(glbRoot);
            const center = scaledBox.getCenter(new THREE.Vector3());
            glbRoot.position.x -= center.x;
            glbRoot.position.z -= center.z;
            glbRoot.position.y -= scaledBox.min.y;
            glbRoot.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });
            inst.scene.add(glbRoot);
            inst.camGoal = new THREE.Vector3(4.2, 1.5, 4.6);
            inst.targetGoal = new THREE.Vector3(0, 0.6, 0);
          },
          undefined,
          () => URL.revokeObjectURL(url)
        );
      },
    }));

    // Handle car model swap
    useEffect(() => {
      const inst = internalRef.current;
      if (!inst.scene || !inst.builtCar) return;
      if (inst.builtCar.model.id === car.id) return;

      const isSoftwareGl = detectSoftwareGl();
      const old = inst.builtCar;
      inst.scene.remove(old.root);
      old.dispose();

      const next = buildPorscheCar(car, isSoftwareGl);
      next.root.position.y = 0;
      inst.scene.add(next.root);
      inst.builtCar = next;
    }, [car]);

    // Handle paint / wheel / caliper updates
    useEffect(() => {
      const bc = internalRef.current.builtCar;
      if (!bc) return;
      if (paintOption) {
        internalRef.current.targetPaint = new THREE.Color(paintOption.hex);
        bc.mats.paint.metalness = paintOption.metalness;
        bc.mats.paint.roughness = paintOption.roughness;
        bc.mats.paint.iridescence = paintOption.iridescence ?? 0;
      }
      if (wheelFinish) {
        bc.setWheelFinish(wheelFinish.hex, wheelFinish.roughness);
      }
      if (caliperHex) {
        bc.setCaliperColor(caliperHex);
      }
    }, [paintOption, wheelFinish, caliperHex, car.id]);

    // Camera choreography when switching anatomyMode or configurator cameraView
    useEffect(() => {
      const inst = internalRef.current;
      if (!inst.camera) return;
      if (sceneKind === 'anatomy') {
        if (anatomyMode === 'engine') {
          const isEv = car.powertrainType === 'ev-dual';
          inst.camGoal = new THREE.Vector3(isEv ? 3.2 : 1.75, isEv ? 1.7 : 1.15, isEv ? 2.6 : -2.25);
          inst.targetGoal = new THREE.Vector3(0, 0.42, isEv ? 0 : -1.05);
        } else if (anatomyMode === 'interior') {
          inst.camGoal = new THREE.Vector3(-0.34, 0.92, -0.35);
          inst.targetGoal = new THREE.Vector3(-0.22, 0.68, 1.35);
        } else if (anatomyMode === 'exploded') {
          inst.camGoal = new THREE.Vector3(5.6, 2.5, 5.8);
          inst.targetGoal = new THREE.Vector3(0, 0.65, 0);
        } else if (anatomyMode === 'cutaway') {
          inst.camGoal = new THREE.Vector3(4.3, 1.65, 3.8);
          inst.targetGoal = new THREE.Vector3(0, 0.56, 0);
        } else if (anatomyMode === 'xray') {
          inst.camGoal = new THREE.Vector3(4.2, 1.75, 4.4);
          inst.targetGoal = new THREE.Vector3(0, 0.56, 0);
        } else {
          inst.camGoal = new THREE.Vector3(4.1, 1.48, 4.5);
          inst.targetGoal = new THREE.Vector3(0, 0.56, 0);
        }
      } else if (sceneKind === 'configurator') {
        if (cameraView === 'interior') {
          inst.camGoal = new THREE.Vector3(-0.34, 0.92, -0.32);
          inst.targetGoal = new THREE.Vector3(-0.2, 0.68, 1.25);
        } else {
          inst.camGoal = new THREE.Vector3(3.85, 1.38, 4.2);
          inst.targetGoal = new THREE.Vector3(0, 0.55, 0);
        }
      }
    }, [anatomyMode, cameraView, sceneKind, car.powertrainType]);

    // Mount WebGL scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
          preserveDrawingBuffer: false,
        });
      } catch {
        setWebglFailed(true);
        stateRef.current.onReady?.();
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.localClippingEnabled = true;

      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      const isBlueprint = stateRef.current.sceneKind === 'anatomy';
      scene.background = new THREE.Color(isBlueprint ? '#07090d' : '#060709');
      scene.fog = new THREE.FogExp2(isBlueprint ? '#07090d' : '#060709', isBlueprint ? 0.04 : 0.052);

      // Studio PMREM Environment
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      // Camera
      const camera = new THREE.PerspectiveCamera(
        stateRef.current.sceneKind === 'hero' ? 36 : 38,
        w / h,
        0.1,
        100
      );
      if (stateRef.current.sceneKind === 'hero') {
        camera.position.set(3.25, 1.18, 4.35);
      } else if (stateRef.current.sceneKind === 'selector') {
        camera.position.set(3.8, 1.35, 4.65);
      } else {
        camera.position.set(4.1, 1.5, 4.5);
      }

      // OrbitControls for interactive scenes
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.target.set(0, 0.56, 0);
      controls.minDistance = 0.4;
      controls.maxDistance = 12;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.enabled = stateRef.current.sceneKind === 'anatomy' || stateRef.current.sceneKind === 'configurator';
      controls.addEventListener('start', () => {
        internalRef.current.camGoal = null;
        internalRef.current.targetGoal = null;
      });
      controls.update();

      // 3-Point Warm/Cool Studio Lighting Rig (enhanced for crisp liquid-metal highlights)
      const hemi = new THREE.HemisphereLight('#bfd6ff', '#222024', 1.15);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff5e6', 3.4);
      keyLight.position.set(5.5, 7.5, 6.2);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      const d = 4.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#d8e6ff', 2.8);
      rimLight.position.set(-5.8, 4.4, -5.6);
      scene.add(rimLight);

      const fillSide = new THREE.DirectionalLight('#e2e8f0', 1.35);
      fillSide.position.set(-6.0, 2.2, 3.8);
      scene.add(fillSide);

      const redAccentLight = new THREE.PointLight('#D5001C', 2.2, 14);
      redAccentLight.position.set(-3.2, 1.8, -3.5);
      scene.add(redAccentLight);

      // Overhead Studio Softboxes (RectAreaLight skipped on software WebGL)
      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softboxA = new THREE.RectAreaLight('#ffffff', 4.5, 6.5, 1.4);
        softboxA.position.set(0, 4.6, 0.8);
        softboxA.rotation.x = -Math.PI / 2;
        scene.add(softboxA);

        const softboxB = new THREE.RectAreaLight('#dbeafe', 2.8, 5.2, 0.8);
        softboxB.position.set(-3.6, 2.8, 0);
        softboxB.lookAt(0, 0.6, 0);
        scene.add(softboxB);
      }

      // Studio Floor
      const { map: floorMap, roughnessMap: floorRough } = createStudioFloorTexture();
      const blueprintTex = createBlueprintGridTexture();
      const floorGeo = new THREE.CircleGeometry(18, 64);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.MeshStandardMaterial({
        map: isBlueprint ? blueprintTex : floorMap,
        roughnessMap: isBlueprint ? null : floorRough,
        roughness: isBlueprint ? 0.8 : 0.34,
        metalness: isBlueprint ? 0.1 : 0.55,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);

      // Subtle turntable ring for selector
      const ringGeo = new THREE.RingGeometry(2.65, 2.74, 72);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#D5001C',
        transparent: true,
        opacity: stateRef.current.sceneKind === 'selector' ? 0.6 : 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.008;
      scene.add(ring);

      // Soft contact shadow disc
      const shadowTex = createContactShadowTexture();
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 5.8).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      shadowPlane.position.y = 0.012;
      scene.add(shadowPlane);

      // Build initial car
      const builtCar = buildPorscheCar(stateRef.current.car, isSoftwareGl);
      scene.add(builtCar.root);

      // Clipping plane for cutaway mode
      const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 10);

      internalRef.current = {
        renderer,
        scene,
        camera,
        controls,
        builtCar,
        camGoal: null,
        targetGoal: null,
        targetPaint: null,
      };

      // Pre-warm shaders
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      stateRef.current.onReady?.();

      // Mouse parallax & raycasting for anatomy hover/click
      let pointerX = 0;
      let pointerY = 0;
      const mouseNdc = new THREE.Vector2();
      const raycaster = new THREE.Raycaster();
      let hoveredId: string | null = null;

      const onPointerMove = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        mouseNdc.set(pointerX, pointerY);

        if (stateRef.current.sceneKind === 'anatomy' && internalRef.current.builtCar) {
          raycaster.setFromCamera(mouseNdc, camera);
          const hits = raycaster.intersectObjects(internalRef.current.builtCar.root.children, true);
          const hitId = hits.find((h) => h.object.userData.partId)?.object.userData.partId || null;
          if (hitId !== hoveredId) {
            hoveredId = hitId;
            stateRef.current.onHoverPart?.(hitId);
          }
        }
      };

      const onClick = () => {
        if (stateRef.current.sceneKind === 'anatomy' && hoveredId) {
          stateRef.current.onSelectPart?.(hoveredId);
        }
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('click', onClick);

      // Resize observer
      const ro = new ResizeObserver(() => {
        const nw = container.clientWidth;
        const nh = container.clientHeight;
        if (nw === 0 || nh === 0) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      });
      ro.observe(container);

      let frameId = 0;
      let timerId = 0;
      let disposed = false;
      let currentExplode = 0;
      let lastTime = performance.now();

      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const st = stateRef.current;
        const activeCar = internalRef.current.builtCar;

        if (activeCar) {
          // Real-time 4D active aero, breathing lights, and thermal/EV pulses
          activeCar.update4D(now * 0.001);

          // Smooth paint lerp
          if (internalRef.current.targetPaint) {
            activeCar.mats.paint.color.lerp(internalRef.current.targetPaint, 1 - Math.exp(-5 * dt));
          }

          // Hero slow turntable & scroll-driven orbit + lights
          if (st.sceneKind === 'hero') {
            activeCar.root.rotation.y = Math.sin(now * 0.00025) * 0.22 + 0.56 + st.scrollProgress * 1.15;
            activeCar.setLightsIntensity(st.scrollProgress);
            const targetCamX = 3.25 + pointerX * 0.42;
            const targetCamY = 1.18 + pointerY * 0.16;
            const targetCamZ = 4.35 - st.scrollProgress * 0.6;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.2, dt);
            camera.lookAt(0, 0.52, 0);
          }

          // Selector rotating showcase
          if (st.sceneKind === 'selector') {
            activeCar.root.rotation.y += dt * 0.34;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, 3.85 + pointerX * 0.45, 3, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.32 + pointerY * 0.18, 3, dt);
            camera.lookAt(0, 0.52, 0);
          }

          // Anatomy Explorer states
          if (st.sceneKind === 'anatomy') {
            const isXRay = st.anatomyMode === 'xray';
            activeCar.setXRayMode(isXRay);
            if (isXRay) {
              activeCar.mats.xrayShell.uniforms.uTime.value = now * 0.001;
            }

            // Smooth explode damping
            const targetExplode = st.anatomyMode === 'exploded' ? st.explodeAmount : 0;
            currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 5.5, dt);
            activeCar.applyExplode(currentExplode);

            // Cutaway clipping plane
            if (st.anatomyMode === 'cutaway') {
              if (st.cutawayAxis === 'z') {
                clipPlane.set(new THREE.Vector3(0, 0, -1), (st.cutawayPos - 0.5) * 5.2);
              } else {
                clipPlane.set(new THREE.Vector3(0, -1, 0), st.cutawayPos * 1.45);
              }
              renderer.clippingPlanes = [clipPlane];
            } else {
              renderer.clippingPlanes = [];
            }

            // Isolate part opacity dimming
            if (st.isolatedPartId) {
              activeCar.parts.forEach((objs, pid) => {
                objs.forEach((obj) => {
                  obj.visible = pid === st.isolatedPartId || pid === 'chassis';
                });
              });
            } else {
              activeCar.parts.forEach((objs) => objs.forEach((o) => (o.visible = true)));
            }

            // Animate interior steering wheel & gauges
            activeCar.steeringWheel.rotation.z = THREE.MathUtils.damp(
              activeCar.steeringWheel.rotation.z,
              pointerX * 0.65,
              6,
              dt
            );
            activeCar.gaugeTexture.update(st.rpm, (st.rpm / 9000) * st.car.specs.topSpeedKmh);
          } else {
            renderer.clippingPlanes = [];
          }

          // Animate Engine internals (pistons, crankshaft, turbos, particles)
          const er = activeCar.engineRig;
          const speedFactor = Math.max(0.4, st.rpm / 1500);
          if (er.crankshaft) {
            er.crankshaft.rotation.z += dt * speedFactor * 6.5;
          }
          er.turbos.forEach((t) => {
            t.rotation.z += dt * speedFactor * 20;
          });
          er.pistons.forEach((p) => {
            const stroke = Math.sin(now * 0.008 * speedFactor + p.phase) * 0.032;
            p.mesh.position.x = p.baseX + stroke * p.bank;
          });
          if (er.currentParticles) {
            const pos = er.currentParticles.geometry.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < pos.count; i++) {
              let z = pos.getZ(i) + dt * speedFactor * 1.4;
              if (z > 1.3) z = -1.3;
              pos.setZ(i, z);
            }
            pos.needsUpdate = true;
          }
          if (er.intakeParticles) {
            const pos = er.intakeParticles.geometry.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < pos.count; i++) {
              let y = pos.getY(i) - dt * speedFactor * 0.6;
              if (y < 0.16) y = 0.48;
              pos.setY(i, y);
            }
            pos.needsUpdate = true;
          }
          if (er.exhaustParticles) {
            const pos = er.exhaustParticles.geometry.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < pos.count; i++) {
              let z = pos.getZ(i) - dt * speedFactor * 1.2;
              if (z < -1.1) z = -0.35;
              pos.setZ(i, z);
            }
            pos.needsUpdate = true;
          }

          // Spin wheels subtly in selector mode
          if (st.sceneKind === 'selector') {
            activeCar.wheels.forEach((wh) => {
              wh.rotation.x += dt * 0.4;
            });
          }
        }

        // Smooth camera goal damping
        if (internalRef.current.camGoal && internalRef.current.targetGoal) {
          camera.position.lerp(internalRef.current.camGoal, 1 - Math.exp(-4.5 * dt));
          controls.target.lerp(internalRef.current.targetGoal, 1 - Math.exp(-4.5 * dt));
          _tmpVec.copy(camera.position).sub(internalRef.current.camGoal);
          _tmpTarget.copy(controls.target).sub(internalRef.current.targetGoal);
          if (_tmpVec.lengthSq() < 0.002 && _tmpTarget.lengthSq() < 0.002) {
            internalRef.current.camGoal = null;
            internalRef.current.targetGoal = null;
          }
        }

        if (controls.enabled) {
          controls.update();
        }

        // Slight exposure boost in Photo Mode
        const targetExp = st.photoMode ? 1.32 : 1.15;
        renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, targetExp, 4, dt);

        // Background tint shift in selector
        if (st.sceneKind === 'selector') {
          _tmpColor.set(st.car.tintHex).lerp(new THREE.Color('#060709'), 0.65);
          (scene.background as THREE.Color).lerp(_tmpColor, 1 - Math.exp(-3 * dt));
          (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          scheduleAfterDraw(renderer, () => tick(performance.now()), (id) => {
            timerId = id;
          });
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      frameId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(timerId);
        ro.disconnect();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('click', onClick);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        controls.dispose();
        internalRef.current.builtCar?.dispose();
        floorMap.dispose();
        floorRough.dispose();
        blueprintTex.dispose();
        shadowTex.dispose();
        envTex.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        renderer.dispose();
      };
    }, []);

    if (webglFailed) {
      return (
        <div className={`relative w-full h-full bg-[#060709] flex items-center justify-center overflow-hidden ${className}`}>
          <img
            src={car.image}
            alt={car.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
        </div>
      );
    }

    return <div ref={mountRef} className={`w-full h-full ${className}`} aria-label={`Interactive 3D view of ${car.name}`} />;
  }
);

PorscheViewport.displayName = 'PorscheViewport';
