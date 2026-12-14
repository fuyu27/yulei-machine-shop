import * as THREE from 'three';

// Wood plank floor, painted on a canvas and laid over the room's floor slab.
// Same brown as the floor's original flat color, with low-contrast boards and
// grain so it reads as wood without pulling focus.
const FLOOR_SIZE = 2.921; // the slab spans x and z 0..2.921 (meters)
const PLANK_WIDTH = FLOOR_SIZE / 20; // ~14.6 cm boards
const BASE = [82, 64, 50]; // the floor's original color, #523F32

function seeded(seed) {
  // small deterministic PRNG so the floor looks the same on every load
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintPlanks(size) {
  const rand = seeded(3322);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const px = size / FLOOR_SIZE; // pixels per meter
  const rows = Math.round(FLOOR_SIZE / PLANK_WIDTH);
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y0 = r * rowH;
    // stagger the board joints row to row
    let x = -rand() * 1.2 * px;
    while (x < size) {
      const len = (0.8 + rand() * 0.9) * px;
      const tone = 0.93 + rand() * 0.14;
      const warm = (rand() - 0.5) * 6;
      const [cr, cg, cb] = [BASE[0] * tone + warm, BASE[1] * tone, BASE[2] * tone - warm];
      ctx.fillStyle = `rgb(${cr | 0},${cg | 0},${cb | 0})`;
      ctx.fillRect(x, y0, len, rowH);

      // grain: faint wavy streaks along the board
      const streaks = 7 + Math.floor(rand() * 6);
      for (let k = 0; k < streaks; k++) {
        const gy = y0 + rand() * rowH;
        const amp = rand() * rowH * 0.12;
        const freq = (1 + rand() * 3) / len;
        const phase = rand() * Math.PI * 2;
        const dark = rand() < 0.6;
        ctx.strokeStyle = dark ? 'rgba(40,28,20,0.18)' : 'rgba(140,110,85,0.10)';
        ctx.lineWidth = 0.6 + rand() * 1.4;
        ctx.beginPath();
        for (let t = 0; t <= len; t += 6) {
          const yy = Math.min(y0 + rowH - 1, Math.max(y0 + 1, gy + Math.sin(t * freq * Math.PI * 2 + phase) * amp));
          if (t === 0) ctx.moveTo(x + t, yy);
          else ctx.lineTo(x + t, yy);
        }
        ctx.stroke();
      }

      // end joint
      ctx.fillStyle = 'rgba(30,21,15,0.55)';
      ctx.fillRect(x + len - 1, y0, 2, rowH);
      x += len;
    }
    // long seam between rows
    ctx.fillStyle = 'rgba(30,21,15,0.6)';
    ctx.fillRect(0, y0, size, 2);
  }
  return canvas;
}

// Finds the floor slab in the room GLB (a flat box spanning the room) and
// gives it planar UVs and the plank texture. The slab shares its original
// palette material with the walls, so it gets a material of its own.
export default function applyFloorPlanks(root) {
  root.updateMatrixWorld(true);
  let floor = null;
  root.traverse((child) => {
    if (floor || !child.isMesh) return;
    const box = new THREE.Box3().setFromObject(child);
    const size = box.getSize(new THREE.Vector3());
    if (size.x > 2.8 && size.z > 2.8 && size.y < 0.2) floor = child;
  });
  if (!floor) return;

  // Top face: boards run along x. Sides: map along their own plane.
  const geo = floor.geometry;
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(floor.matrixWorld);
    const ny = Math.abs(nrm.getY(i));
    const nx = Math.abs(nrm.getX(i));
    let u;
    let v;
    if (ny > 0.5) [u, v] = [p.x, p.z];
    else if (nx > 0.5) [u, v] = [p.z, p.y];
    else [u, v] = [p.x, p.y];
    uv[i * 2] = u / FLOOR_SIZE;
    uv[i * 2 + 1] = 1 - v / FLOOR_SIZE;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

  const texture = new THREE.CanvasTexture(paintPlanks(2048));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  floor.material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.75, metalness: 0 });
}
