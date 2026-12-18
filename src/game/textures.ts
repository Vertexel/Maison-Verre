import * as THREE from 'three';

export interface MaterialMapSet {
  diffuse: THREE.CanvasTexture;
  specular: THREE.CanvasTexture;
  metalness: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  ao: THREE.CanvasTexture;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAniso: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createMarbleMaps(repeatX: number, repeatY: number, maxAniso: number): MaterialMapSet {
  const size = 512;
  const rand = seededRand(101);
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  // Warm Carrara base
  d.fillStyle = '#e7e4dc';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#d2d2d2';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#080808';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#383838';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#f2f2f2';
  a.fillRect(0, 0, size, size);

  // Subtle mineral mottling
  for (let i = 0; i < 65; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const gr = 30 + rand() * 110;
    const grad = d.createRadialGradient(gx, gy, 0, gx, gy, gr);
    const alpha = 0.04 + rand() * 0.06;
    grad.addColorStop(0, `rgba(175,170,162,${alpha})`);
    grad.addColorStop(1, 'rgba(175,170,162,0)');
    d.fillStyle = grad;
    d.fillRect(0, 0, size, size);
  }

  // Organic veining across diffuse, specular, roughness
  for (let v = 0; v < 22; v++) {
    let x = rand() * size;
    let y = rand() * size;
    const isMajor = v < 7;
    d.beginPath();
    s.beginPath();
    r.beginPath();
    a.beginPath();
    d.moveTo(x, y);
    s.moveTo(x, y);
    r.moveTo(x, y);
    a.moveTo(x, y);
    const angleBase = 0.55 + (rand() - 0.5) * 0.7;
    for (let step = 0; step < 18; step++) {
      x += Math.cos(angleBase + (rand() - 0.5) * 0.9) * (16 + rand() * 24);
      y += Math.sin(angleBase + (rand() - 0.5) * 0.9) * (16 + rand() * 24);
      d.lineTo(x, y);
      s.lineTo(x, y);
      r.lineTo(x, y);
      a.lineTo(x, y);
    }
    d.strokeStyle = isMajor ? `rgba(116,112,108,0.28)` : `rgba(148,144,136,0.16)`;
    d.lineWidth = isMajor ? 2.4 + rand() * 2.2 : 0.9 + rand() * 1.1;
    d.stroke();

    s.strokeStyle = 'rgba(170,170,170,0.35)';
    s.lineWidth = d.lineWidth * 1.2;
    s.stroke();

    r.strokeStyle = 'rgba(95,95,95,0.4)';
    r.lineWidth = d.lineWidth;
    r.stroke();

    a.strokeStyle = 'rgba(205,205,205,0.28)';
    a.lineWidth = d.lineWidth;
    a.stroke();
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createKitchenTileMaps(repeatX: number, repeatY: number, maxAniso: number): MaterialMapSet {
  const size = 512;
  const rand = seededRand(202);
  const tiles = 4;
  const step = size / tiles;

  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = '#1c1f22';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#252525';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#141414';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#c8c8c8';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#757575';
  a.fillRect(0, 0, size, size);

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * step + 4;
      const y = ty * step + 4;
      const w = step - 8;
      const checker = (tx + ty) % 2 === 0;
      const base = checker ? 48 + Math.floor(rand() * 8) : 64 + Math.floor(rand() * 8);
      d.fillStyle = `rgb(${base + 2}, ${base + 3}, ${base + 4})`;
      d.fillRect(x, y, w, w);

      // Subtle mineral flecks
      for (let f = 0; f < 40; f++) {
        const fx = x + rand() * w;
        const fy = y + rand() * w;
        const fv = base + (rand() > 0.5 ? 10 : -8);
        d.fillStyle = `rgba(${fv},${fv},${fv + 2},0.35)`;
        d.fillRect(fx, fy, 2 + rand() * 3, 2 + rand() * 3);
      }

      const specVal = checker ? 115 : 138;
      s.fillStyle = `rgb(${specVal},${specVal},${specVal})`;
      s.fillRect(x, y, w, w);

      m.fillStyle = checker ? '#1f1f1f' : '#262626';
      m.fillRect(x, y, w, w);

      r.fillStyle = checker ? '#727272' : '#666666';
      r.fillRect(x, y, w, w);

      a.fillStyle = '#f0f0f0';
      a.fillRect(x + 3, y + 3, w - 6, w - 6);
    }
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createWoodParquetMaps(repeatX: number, repeatY: number, maxAniso: number): MaterialMapSet {
  const size = 512;
  const rand = seededRand(303);
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = '#2d1f15';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#404040';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#080808';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#b0b0b0';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#828282';
  a.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const cols = 2;
  const colW = size / cols;

  for (let ry = 0; ry < rows; ry++) {
    const offset = (ry % 2) * (colW * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const px = cx * colW + offset + 2;
      const py = ry * rowH + 2;
      const pw = colW - 4;
      const ph = rowH - 4;

      const rr = 84 + Math.floor(rand() * 24);
      const gg = 58 + Math.floor(rand() * 18);
      const bb = 38 + Math.floor(rand() * 14);
      d.fillStyle = `rgb(${rr},${gg},${bb})`;
      d.fillRect(px, py, pw, ph);

      // Wood grain fibers
      for (let g = 0; g < 18; g++) {
        const gy = py + (g / 18) * ph + (rand() - 0.5) * 2;
        d.strokeStyle = rand() > 0.5 ? `rgba(52,32,18,0.28)` : `rgba(128,92,62,0.18)`;
        d.lineWidth = 1 + rand() * 1.4;
        d.beginPath();
        d.moveTo(px, gy);
        d.lineTo(px + pw, gy + (rand() - 0.5) * 4);
        d.stroke();
      }

      const sp = 115 + Math.floor(rand() * 35);
      s.fillStyle = `rgb(${sp},${sp},${sp})`;
      s.fillRect(px, py, pw, ph);

      r.fillStyle = `rgb(${100 + Math.floor(rand() * 28)},${100 + Math.floor(rand() * 28)},${100 + Math.floor(rand() * 28)})`;
      r.fillRect(px, py, pw, ph);

      a.fillStyle = '#ececec';
      a.fillRect(px + 2, py + 2, pw - 4, ph - 4);
    }
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createBrushedMetalMaps(
  baseRgb: [number, number, number],
  metalLevel: number,
  roughLevel: number,
  specLevel: number,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
  seed: number
): MaterialMapSet {
  const size = 256;
  const rand = seededRand(seed);
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  d.fillRect(0, 0, size, size);
  const sv = Math.round(specLevel * 255);
  s.fillStyle = `rgb(${sv},${sv},${sv})`;
  s.fillRect(0, 0, size, size);
  const mv = Math.round(metalLevel * 255);
  m.fillStyle = `rgb(${mv},${mv},${mv})`;
  m.fillRect(0, 0, size, size);
  const rv = Math.round(roughLevel * 255);
  r.fillStyle = `rgb(${rv},${rv},${rv})`;
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#f2f2f2';
  a.fillRect(0, 0, size, size);

  // Horizontal brushed scratches
  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 24 + rand() * 140;
    const delta = (rand() - 0.5) * 28;
    const cr = Math.max(0, Math.min(255, Math.round(baseRgb[0] + delta)));
    const cg = Math.max(0, Math.min(255, Math.round(baseRgb[1] + delta)));
    const cb = Math.max(0, Math.min(255, Math.round(baseRgb[2] + delta)));
    d.strokeStyle = `rgba(${cr},${cg},${cb},0.45)`;
    d.lineWidth = 0.8 + rand() * 0.9;
    d.beginPath();
    d.moveTo(x, y);
    d.lineTo(x + len, y);
    d.stroke();

    const sd = Math.max(0, Math.min(255, Math.round(sv + delta * 1.4)));
    s.strokeStyle = `rgba(${sd},${sd},${sd},0.4)`;
    s.beginPath();
    s.moveTo(x, y);
    s.lineTo(x + len, y);
    s.stroke();

    const rd = Math.max(20, Math.min(240, Math.round(rv - delta * 1.2)));
    r.strokeStyle = `rgba(${rd},${rd},${rd},0.35)`;
    r.beginPath();
    r.moveTo(x, y);
    r.lineTo(x + len, y);
    r.stroke();
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createWallTileMaps(repeatX: number, repeatY: number, maxAniso: number): MaterialMapSet {
  const size = 512;
  const rand = seededRand(505);
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = '#18211f';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#303030';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#080808';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#b0b0b0';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#6c6c6c';
  a.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rh = size / rows;
  const cw = size / cols;

  for (let ry = 0; ry < rows; ry++) {
    const off = (ry % 2) * (cw * 0.5);
    for (let cx = -1; cx <= cols; cx++) {
      const x = cx * cw + off + 3;
      const y = ry * rh + 3;
      const w = cw - 6;
      const h = rh - 6;
      const tint = Math.floor(rand() * 14);
      // Deep heritage bottle-green / charcoal subway tile
      d.fillStyle = `rgb(${32 + tint}, ${47 + tint}, ${45 + tint})`;
      d.fillRect(x, y, w, h);

      // Glaze highlight edge
      s.fillStyle = `rgb(${180 + tint}, ${180 + tint}, ${180 + tint})`;
      s.fillRect(x, y, w, h);

      r.fillStyle = `rgb(${55 + tint}, ${55 + tint}, ${55 + tint})`;
      r.fillRect(x, y, w, h);

      a.fillStyle = '#f2f2f2';
      a.fillRect(x + 3, y + 3, w - 6, h - 6);
    }
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createButcherBlockMaps(repeatX: number, repeatY: number, maxAniso: number): MaterialMapSet {
  const size = 256;
  const rand = seededRand(606);
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = '#3b2617';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#484848';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#050505';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#b4b4b4';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#b8b8b8';
  a.fillRect(0, 0, size, size);

  const strips = 8;
  const sh = size / strips;
  for (let i = 0; i < strips; i++) {
    const blocks = 4;
    const bw = size / blocks;
    const off = (i % 2) * (bw * 0.5);
    for (let j = -1; j <= blocks; j++) {
      const rr = 112 + Math.floor(rand() * 38);
      const gg = 72 + Math.floor(rand() * 24);
      const bb = 42 + Math.floor(rand() * 16);
      d.fillStyle = `rgb(${rr},${gg},${bb})`;
      d.fillRect(j * bw + off + 1, i * sh + 1, bw - 2, sh - 2);
      s.fillStyle = `rgb(${85 + Math.floor(rand() * 24)},${85 + Math.floor(rand() * 24)},${85 + Math.floor(rand() * 24)})`;
      s.fillRect(j * bw + off + 1, i * sh + 1, bw - 2, sh - 2);
      a.fillStyle = '#efefef';
      a.fillRect(j * bw + off + 2, i * sh + 2, bw - 4, sh - 4);
    }
  }

  return {
    diffuse: finalizeTexture(dc, true, repeatX, repeatY, maxAniso),
    specular: finalizeTexture(sc, false, repeatX, repeatY, maxAniso),
    metalness: finalizeTexture(mc, false, repeatX, repeatY, maxAniso),
    roughness: finalizeTexture(rc, false, repeatX, repeatY, maxAniso),
    ao: finalizeTexture(ac, false, repeatX, repeatY, maxAniso),
  };
}

function createLinenMaps(maxAniso: number): MaterialMapSet {
  const size = 256;
  const [dc, d] = makeCanvas(size);
  const [sc, s] = makeCanvas(size);
  const [mc, m] = makeCanvas(size);
  const [rc, r] = makeCanvas(size);
  const [ac, a] = makeCanvas(size);

  d.fillStyle = '#ebe5d8';
  d.fillRect(0, 0, size, size);
  s.fillStyle = '#282828';
  s.fillRect(0, 0, size, size);
  m.fillStyle = '#000000';
  m.fillRect(0, 0, size, size);
  r.fillStyle = '#e5e5e5';
  r.fillRect(0, 0, size, size);
  a.fillStyle = '#ececec';
  a.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    d.fillStyle = 'rgba(205,198,184,0.28)';
    d.fillRect(i, 0, 1, size);
    d.fillRect(0, i, size, 1);
    a.fillStyle = 'rgba(195,195,195,0.22)';
    a.fillRect(i, 0, 1, size);
    a.fillRect(0, i, size, 1);
  }

  return {
    diffuse: finalizeTexture(dc, true, 2, 2, maxAniso),
    specular: finalizeTexture(sc, false, 2, 2, maxAniso),
    metalness: finalizeTexture(mc, false, 2, 2, maxAniso),
    roughness: finalizeTexture(rc, false, 2, 2, maxAniso),
    ao: finalizeTexture(ac, false, 2, 2, maxAniso),
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(6,8,10,0.62)');
  grad.addColorStop(0.55, 'rgba(6,8,10,0.26)');
  grad.addColorStop(1, 'rgba(6,8,10,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export interface KitchenTextureLibrary {
  marble: MaterialMapSet;
  kitchenTile: MaterialMapSet;
  parquet: MaterialMapSet;
  stainless: MaterialMapSet;
  copper: MaterialMapSet;
  brass: MaterialMapSet;
  castIron: MaterialMapSet;
  wallTile: MaterialMapSet;
  butcherBlock: MaterialMapSet;
  linen: MaterialMapSet;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createKitchenTextureLibrary(maxAniso: number): KitchenTextureLibrary {
  const marble = createMarbleMaps(2, 2, maxAniso);
  const kitchenTile = createKitchenTileMaps(10, 7, maxAniso);
  const parquet = createWoodParquetMaps(12, 8, maxAniso);
  const stainless = createBrushedMetalMaps([178, 184, 190], 0.92, 0.24, 0.95, 1.5, 1.5, maxAniso, 404);
  const copper = createBrushedMetalMaps([196, 118, 76], 0.94, 0.26, 0.96, 1, 1, maxAniso, 405);
  const brass = createBrushedMetalMaps([198, 162, 92], 0.92, 0.28, 0.94, 1, 1, maxAniso, 406);
  const castIron = createBrushedMetalMaps([46, 48, 52], 0.55, 0.72, 0.32, 2, 2, maxAniso, 407);
  const wallTile = createWallTileMaps(8, 2, maxAniso);
  const butcherBlock = createButcherBlockMaps(1, 1, maxAniso);
  const linen = createLinenMaps(maxAniso);
  const contactShadow = createContactShadowTexture();

  const sets = [marble, kitchenTile, parquet, stainless, copper, brass, castIron, wallTile, butcherBlock, linen];

  return {
    marble,
    kitchenTile,
    parquet,
    stainless,
    copper,
    brass,
    castIron,
    wallTile,
    butcherBlock,
    linen,
    contactShadow,
    dispose: () => {
      for (const s of sets) {
        s.diffuse.dispose();
        s.specular.dispose();
        s.metalness.dispose();
        s.roughness.dispose();
        s.ao.dispose();
      }
      contactShadow.dispose();
    },
  };
}
