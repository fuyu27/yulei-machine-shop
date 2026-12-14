import * as THREE from 'three';

// Round lime-green rug on the floor between the laptop and the humanoid.
// The pattern is painted on a canvas, so there's no image file to load.
const RUG_CENTER = [1.55, 1.55]; // room x, z (meters)
const RUG_RADIUS = 1.125;
const FLOOR_Y = 0.1524; // top of the room's floor slab
const RUG_THICKNESS = 0.003;

function paintRug(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;
  const ring = (r, color) => {
    ctx.beginPath();
    ctx.arc(c, c, r * c, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  // border, field, inner rings, and a center medallion
  ring(1.0, '#6F9A2B');
  ring(0.93, '#A6CF4A');
  ring(0.8, '#C3E27A');
  ring(0.77, '#A6CF4A');
  ring(0.5, '#93BF3C');
  ring(0.47, '#B4D85E');
  ring(0.2, '#C3E27A');
  ring(0.17, '#93BF3C');

  // a ring of small dots between the inner rings
  ctx.fillStyle = '#D6EC9A';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(c + Math.cos(a) * 0.635 * c, c + Math.sin(a) * 0.635 * c, size * 0.008, 0, Math.PI * 2);
    ctx.fill();
  }

  // woven texture: fine speckle so it reads as fabric, not flat plastic
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 22;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n * 0.6));
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function addRug(scene) {
  const texture = new THREE.CanvasTexture(paintRug(1024));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const top = new THREE.MeshStandardMaterial({ map: texture, roughness: 1, metalness: 0 });
  const edge = new THREE.MeshStandardMaterial({ color: '#5E8524', roughness: 1, metalness: 0 });
  // CylinderGeometry groups: 0 = side, 1 = top cap, 2 = bottom cap
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(RUG_RADIUS, RUG_RADIUS, RUG_THICKNESS, 128),
    [edge, top, edge],
  );
  rug.position.set(RUG_CENTER[0], FLOOR_Y + RUG_THICKNESS / 2, RUG_CENTER[1]);
  rug.name = 'rug';
  scene.add(rug);
  return rug;
}

export default addRug;
