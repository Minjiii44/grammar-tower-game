import * as THREE from 'three';

/**
 * Procedural PBR Texture & Material Generators
 * Zero external asset dependencies; generates crisp albedo, bump, and roughness
 * maps on HTML5 canvases with proper color spaces and anisotropic filtering.
 */

function seededNoise(x: number, y: number, seed = 1337): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Creates a weathered volcanic basalt / carved stone albedo + bump pair.
 */
export function createStoneBlockTextures(
  baseHex: string,
  veinHex: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;

  // Albedo
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle sedimentary / basalt grain speckles
  for (let i = 0; i < 1600; i++) {
    const x = seededNoise(i, 1, 11) * size;
    const y = seededNoise(i, 2, 23) * size;
    const r = 0.8 + seededNoise(i, 3, 37) * 2.6;
    const dark = seededNoise(i, 4, 41) > 0.45;
    ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, r, r);
  }

  // Carved ashlar stone block joints & subtle mineral veins
  ctx.strokeStyle = 'rgba(10, 10, 12, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, size - 4, size - 4);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size * 0.5);
  ctx.moveTo(size * 0.25, size * 0.5);
  ctx.lineTo(size * 0.25, size);
  ctx.moveTo(size * 0.75, size * 0.5);
  ctx.lineTo(size * 0.75, size);
  ctx.stroke();

  // Mineral veins
  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.22;
  for (let v = 0; v < 5; v++) {
    ctx.beginPath();
    let vx = seededNoise(v, 5, 53) * size;
    let vy = seededNoise(v, 6, 61) * size;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 5; s++) {
      vx += (seededNoise(v, s + 10, 71) - 0.5) * 65;
      vy += (seededNoise(v, s + 20, 83) - 0.5) * 65;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  // Bump map (linear data)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1400; i++) {
    const x = seededNoise(i, 7, 19) * size;
    const y = seededNoise(i, 8, 29) * size;
    const val = Math.floor(95 + seededNoise(i, 9, 43) * 70);
    bctx.fillStyle = `rgb(${val},${val},${val})`;
    bctx.fillRect(x, y, 2.5, 2.5);
  }
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 4;
  bctx.strokeRect(2, 2, size - 4, size - 4);
  bctx.beginPath();
  bctx.moveTo(0, size * 0.5);
  bctx.lineTo(size, size * 0.5);
  bctx.moveTo(size * 0.5, 0);
  bctx.lineTo(size * 0.5, size * 0.5);
  bctx.stroke();

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Creates a stratified volcanic basalt cliff albedo + bump texture pair with fine geological detail.
 */
export function createVolcanicCliffTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Dark basalt base gradient
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#2a272b');
  grad.addColorStop(0.5, '#221f22');
  grad.addColorStop(1, '#31231e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Fine mineral grain & rock pitting
  for (let i = 0; i < 4500; i++) {
    const x = seededNoise(i, 1, 301) * size;
    const y = seededNoise(i, 2, 307) * size;
    const w = 1 + seededNoise(i, 3, 311) * 3.5;
    const dark = seededNoise(i, 4, 313) > 0.45;
    ctx.fillStyle = dark ? 'rgba(8, 7, 9, 0.28)' : 'rgba(130, 120, 118, 0.10)';
    ctx.fillRect(x, y, w, w);

    const bVal = dark ? 90 : 165;
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bctx.fillRect(x, y, w, w);
  }

  // Horizontal & diagonal basalt strata cracks
  for (let s = 0; s < 36; s++) {
    const y0 = seededNoise(s, 5, 331) * size;
    ctx.strokeStyle = s % 3 === 0 ? 'rgba(85, 38, 22, 0.35)' : 'rgba(10, 9, 12, 0.55)';
    ctx.lineWidth = 1.5 + seededNoise(s, 6, 337) * 2.5;
    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 3;

    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(0, y0);
    bctx.moveTo(0, y0);
    for (let seg = 1; seg <= 8; seg++) {
      const px = (seg / 8) * size;
      const py = y0 + (seededNoise(s, seg + 10, 347) - 0.5) * 28;
      ctx.lineTo(px, py);
      bctx.lineTo(px, py);
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Vertical columnar basalt fractures
  for (let v = 0; v < 24; v++) {
    let x = seededNoise(v, 7, 353) * size;
    ctx.strokeStyle = 'rgba(12, 10, 14, 0.48)';
    ctx.lineWidth = 1.6;
    bctx.strokeStyle = '#404040';
    bctx.lineWidth = 2.4;

    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(x, 0);
    bctx.moveTo(x, 0);
    for (let seg = 1; seg <= 8; seg++) {
      x += (seededNoise(v, seg + 20, 359) - 0.5) * 18;
      const py = (seg / 8) * size;
      ctx.lineTo(x, py);
      bctx.lineTo(x, py);
    }
    ctx.stroke();
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 5);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 5);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Creates a realistic cracked obsidian-crust & incandescent magma texture pair
 * (darkened volcanic crust albedo + glowing fissure emissiveMap) for the caldera floor.
 */
export function createMagmaTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const ectx = emissiveCanvas.getContext('2d')!;

  // Rich molten core gradient (deep volcanic orange-crimson so it never looks washed out)
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#c22900');
  baseGrad.addColorStop(0.35, '#ff5900');
  baseGrad.addColorStop(0.7, '#991b00');
  baseGrad.addColorStop(1, '#e64500');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  ectx.fillStyle = '#ff9d3b';
  ectx.fillRect(0, 0, size, size);

  // White-hot incandescent magma veins
  for (let i = 0; i < 65; i++) {
    let x = seededNoise(i, 1, 91) * size;
    let y = seededNoise(i, 2, 97) * size;
    const isHot = i % 3 === 0;
    ctx.strokeStyle = isHot ? 'rgba(255, 224, 130, 0.85)' : 'rgba(255, 115, 24, 0.72)';
    ctx.lineWidth = 2.5 + seededNoise(i, 3, 101) * 6;
    ectx.strokeStyle = isHot ? '#ffffff' : '#ffb84d';
    ectx.lineWidth = ctx.lineWidth;

    ctx.beginPath();
    ectx.beginPath();
    ctx.moveTo(x, y);
    ectx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (seededNoise(i, s + 4, 109) - 0.5) * 140;
      y += (seededNoise(i, s + 9, 113) - 0.5) * 140;
      ctx.lineTo(x, y);
      ectx.lineTo(x, y);
    }
    ctx.stroke();
    ectx.stroke();
  }

  // Cooled dark basalt/obsidian crust islands with glowing orange rim fractures
  for (let i = 0; i < 150; i++) {
    const cx = seededNoise(i, 11, 211) * size;
    const cy = seededNoise(i, 12, 223) * size;
    const rx = 20 + seededNoise(i, 13, 227) * 58;
    const ry = 16 + seededNoise(i, 14, 229) * 46;
    const sides = 5 + Math.floor(seededNoise(i, 15, 233) * 4);

    const drawCrustPoly = (target: CanvasRenderingContext2D, fill: string, stroke: string, lw: number) => {
      target.beginPath();
      for (let k = 0; k < sides; k++) {
        const ang = (k / sides) * Math.PI * 2 + seededNoise(i, k, 241) * 0.45;
        const radMod = 0.68 + seededNoise(i, k + 20, 251) * 0.48;
        const px = cx + Math.cos(ang) * rx * radMod;
        const py = cy + Math.sin(ang) * ry * radMod;
        if (k === 0) target.moveTo(px, py);
        else target.lineTo(px, py);
      }
      target.closePath();
      target.fillStyle = fill;
      target.fill();
      target.strokeStyle = stroke;
      target.lineWidth = lw;
      target.stroke();
    };

    drawCrustPoly(ctx, '#160d0c', '#8a1e04', 3.2);
    drawCrustPoly(ectx, '#0c0402', '#c2410c', 3.0);
  }

  // Subtle rocky surface variation on cooled plates
  for (let j = 0; j < 1800; j++) {
    const x = seededNoise(j, 31, 401) * size;
    const y = seededNoise(j, 32, 409) * size;
    ctx.fillStyle = j % 2 === 0 ? 'rgba(0,0,0,0.18)' : 'rgba(255,140,40,0.06)';
    ctx.fillRect(x, y, 3, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.repeat.set(6, 6);
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap };
}

/**
 * Technical ripstop / woven cloth albedo + bump texture pair for climber jacket & cargo pants.
 */
export function createRipstopFabricPair(baseColor: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Fine woven micro-threads
  for (let i = 0; i < 1800; i++) {
    const x = seededNoise(i, 1, 501) * size;
    const y = seededNoise(i, 2, 509) * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 2);
    const v = i % 2 === 0 ? 142 : 114;
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 2, 2);
  }

  // Ripstop grid reinforcement weave
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  bctx.strokeStyle = '#a4a4a4';
  bctx.lineWidth = 1.2;
  for (let p = 0; p < size; p += 10) {
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    bctx.moveTo(p, 0);
    bctx.lineTo(p, size);
    bctx.moveTo(0, p);
    bctx.lineTo(size, p);
    ctx.stroke();
    bctx.stroke();
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
  bctx.strokeStyle = '#5c5c5c';
  for (let p = 5; p < size; p += 10) {
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    bctx.moveTo(p, 0);
    bctx.lineTo(p, size);
    bctx.moveTo(0, p);
    bctx.lineTo(size, p);
    ctx.stroke();
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

export function createRipstopFabricTexture(baseColor: string): THREE.CanvasTexture {
  return createRipstopFabricPair(baseColor).map;
}

/**
 * Full-grain weathered leather albedo + bump textures for boots, belt & hatbands.
 */
export function createLeatherTextures(baseHex = '#422818'): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const x = seededNoise(i, 1, 601) * size;
    const y = seededNoise(i, 2, 607) * size;
    const r = 1 + seededNoise(i, 3, 613) * 2.5;
    const dark = seededNoise(i, 4, 617) > 0.48;
    ctx.fillStyle = dark ? 'rgba(0,0,0,0.16)' : 'rgba(255,215,175,0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = dark ? 95 : 155;
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Ribbed knit wool texture pair for alpine beanie & cuffs.
 */
export function createKnitTextures(baseHex = '#7c2323'): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 8) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, 0, 2, size);
    bctx.fillStyle = '#3c3c3c';
    bctx.fillRect(x, 0, 3, size);
    bctx.fillStyle = '#bcbcbc';
    bctx.fillRect(x + 3, 0, 4, size);

    for (let y = 0; y < size; y += 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 5, y + 4);
      ctx.lineTo(x + 8, y);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

/**
 * Subtle organic skin pore bump map for realistic facial & hand lighting response.
 */
export function createSkinBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    const x = seededNoise(i, 1, 701) * size;
    const y = seededNoise(i, 2, 709) * size;
    const val = Math.floor(112 + seededNoise(i, 3, 719) * 32);
    ctx.fillStyle = `rgb(${val},${val},${val})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Detailed hair strand texture so hair reads with natural fibers & depth.
 */
export function createHairTexture(baseHex = '#241710'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = seededNoise(i, 1, 77) * size;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1 + seededNoise(i, 2, 88) * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (seededNoise(i, 3, 99) - 0.5) * 8, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Soft radial contact shadow texture (replaces flat hard circle shadow).
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Detailed radial iris CanvasTexture for realistic eyes.
 */
export function createIrisTexture(irisHex = '#2f5878'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.fillStyle = irisHex;
  ctx.fillRect(0, 0, size, size);

  // Outer limbal ring
  const ringGrad = ctx.createRadialGradient(c, c, 12, c, c, c);
  ringGrad.addColorStop(0, '#6290b5');
  ringGrad.addColorStop(0.55, irisHex);
  ringGrad.addColorStop(0.88, '#132433');
  ringGrad.addColorStop(1, '#0c1620');
  ctx.fillStyle = ringGrad;
  ctx.fillRect(0, 0, size, size);

  // Radial iris fibers
  ctx.strokeStyle = 'rgba(220, 240, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * 14, c + Math.sin(a) * 14);
    ctx.lineTo(c + Math.cos(a) * 52, c + Math.sin(a) * 52);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
