import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createCarbonFiberTextures(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 256;
  const [cMap, ctxM] = createCanvas(size, size);
  const [cRough, ctxR] = createCanvas(size, size);

  ctxM.fillStyle = '#141518';
  ctxM.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#707070';
  ctxR.fillRect(0, 0, size, size);

  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const diag = ((x / step) + (y / step)) % 2 === 0;
      const g = ctxM.createLinearGradient(x, y, x + step, y + step);
      if (diag) {
        g.addColorStop(0, '#101114');
        g.addColorStop(0.5, '#2b2e35');
        g.addColorStop(1, '#101114');
      } else {
        g.addColorStop(0, '#1d1f24');
        g.addColorStop(0.5, '#121316');
        g.addColorStop(1, '#262930');
      }
      ctxM.fillStyle = g;
      ctxM.fillRect(x, y, step, step);

      ctxR.fillStyle = diag ? '#383838' : '#787878';
      ctxR.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 8);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(8, 8);

  return { map, roughnessMap };
}

export function createMetallicFlakeNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#8080ff';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 112 + Math.floor(Math.random() * 32);
    const g = 112 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${r},${g},255)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

export function createStudioFloorTexture(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const [cMap, ctxM] = createCanvas(size, size);
  const [cRough, ctxR] = createCanvas(size, size);

  const grad = ctxM.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#1e2024');
  grad.addColorStop(0.55, '#101114');
  grad.addColorStop(1, '#070709');
  ctxM.fillStyle = grad;
  ctxM.fillRect(0, 0, size, size);

  // Subtle wet concrete variation
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 6 + Math.random() * 32;
    ctxM.fillStyle = `rgba(255,255,255,${Math.random() * 0.015})`;
    ctxM.beginPath();
    ctxM.arc(x, y, rad, 0, Math.PI * 2);
    ctxM.fill();
  }

  ctxR.fillStyle = '#555555';
  ctxR.fillRect(0, 0, size, size);
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 10 + Math.random() * 55;
    const v = 35 + Math.floor(Math.random() * 85);
    ctxR.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctxR.beginPath();
    ctxR.arc(x, y, rad, 0, Math.PI * 2);
    ctxR.fill();
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  return { map, roughnessMap };
}

export function createBlueprintGridTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(180,200,235,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(213,0,28,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTyreSidewallTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#141517';
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size / 2, size / 2);

  // Subtle concentric ridges
  for (let r = 175; r < 245; r += 8) {
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#b4b8be';
  ctx.font = '700 22px Urbanist, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const label = 'MICHELIN   ·   PILOT SPORT CUP 2 R   ·   PORSCHE   ·   ';
  const radius = 212;
  for (let i = 0; i < label.length; i++) {
    const angle = (i / label.length) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillText(label[i], 0, -radius);
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDrilledBrakeDiscTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#4c5158';
  ctx.fillRect(0, 0, size, size);

  // Concentric brushed grooves
  for (let r = 90; r < 245; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cross-drilled ceramic holes
  ctx.fillStyle = '#09090b';
  for (let spoke = 0; spoke < 12; spoke++) {
    const baseA = (spoke / 12) * Math.PI * 2;
    for (let j = 0; j < 4; j++) {
      const r = 122 + j * 28;
      const a = baseA + j * 0.09;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSideStripeTexture(label: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 96);
  ctx.clearRect(0, 0, 512, 96);
  ctx.fillStyle = '#D5001C';
  ctx.fillRect(0, 14, 512, 68);
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 18, 512, 3);
  ctx.fillRect(0, 75, 512, 3);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 900 44px Urbanist, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.82, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export class LiveGaugeClusterTexture {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;

  constructor() {
    const [canvas, ctx] = createCanvas(512, 192);
    this.canvas = canvas;
    this.ctx = ctx;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.update(1100, 0);
  }

  update(rpm: number, speedKmh: number) {
    const { ctx, canvas } = this;
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawDial = (cx: number, cy: number, r: number, val: number, max: number, label: string, accent = false) => {
      ctx.strokeStyle = accent ? '#d5001c' : '#3a3f4a';
      ctx.lineWidth = accent ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.78, Math.PI * 2.22);
      ctx.stroke();

      // Redline arc
      if (accent) {
        ctx.strokeStyle = '#ff2340';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, Math.PI * 1.98, Math.PI * 2.22);
        ctx.stroke();
      }

      // Needle
      const t = Math.min(1, Math.max(0, val / max));
      const a = Math.PI * 0.78 + t * Math.PI * 1.44;
      ctx.strokeStyle = '#D5001C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(Math.round(val).toString(), cx, cy + 28);

      ctx.fillStyle = '#8a8a91';
      ctx.font = '600 9px Manrope, sans-serif';
      ctx.fillText(label, cx, cy + 44);
    };

    drawDial(92, 102, 52, 92, 130, 'OIL °C');
    drawDial(172, 102, 48, 3.8, 5, 'BAR');
    drawDial(256, 98, 72, rpm / 1000, 9.5, 'RPM ×1000', true);
    drawDial(340, 102, 48, speedKmh, 340, 'KM/H');
    drawDial(420, 102, 52, 68, 100, 'FUEL %');

    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}

export function createInfotainmentTexture(modelName: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 160);
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = '#D5001C';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 240, 144);

  ctx.fillStyle = '#D5001C';
  ctx.fillRect(20, 22, 6, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px Urbanist, sans-serif';
  ctx.fillText(modelName.toUpperCase(), 34, 35);

  ctx.fillStyle = '#9aa0aa';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText('PCM TELEMETRY · TRACK MODE', 20, 58);

  // Mini track outline
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 118);
  ctx.bezierCurveTo(60, 74, 128, 72, 148, 102);
  ctx.bezierCurveTo(168, 132, 220, 120, 212, 86);
  ctx.stroke();

  ctx.fillStyle = '#D5001C';
  ctx.beginPath();
  ctx.arc(138, 88, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
