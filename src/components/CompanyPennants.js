import * as THREE from 'three';

// Small felt pennants: the companies Yulei has worked at, stacked on the left
// wall under the blue record in the back corner (most recent on top, the middle one set to the side), and a
// big Michigan one on the back wall, above the photo frames over
// the tool chest. Text only, in plain pennant colors, not the companies'
// logos. Decor, not clickable.
const WALL_OFFSET = 0.022; // just off a wall's face, like the photo frames
const PENNANTS = [
  // left wall: at = [z, y]
  { text: 'H3D', felt: '#1F5E4B', ink: '#F4E9C8', wall: 'left', at: [0.53, 1.5], tilt: 0.05 },
  { text: 'BOEING', felt: '#1D3F8F', ink: '#FFFFFF', wall: 'left', at: [0.35, 1.365], tilt: -0.035 },
  { text: 'AMAZON ROBOTICS', felt: '#2B2F38', ink: '#F2A93B', wall: 'left', at: [0.53, 1.23], tilt: 0.03 },
  // back wall: at = [x, y] (the porthole window fills the wall right up to
  // the frames, so it goes above them)
  { text: 'MICHIGAN', felt: '#00274C', ink: '#FFCB05', wall: 'back', at: [2.36, 2.1], tilt: -0.03, scale: 2 },
];
const LENGTH = 0.27; // each pennant, sleeve to tip
const HEIGHT = 0.1;

function pennantTexture({ text, felt, ink }) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  const sleeve = 46;
  // felt triangle
  ctx.fillStyle = felt;
  ctx.beginPath();
  ctx.moveTo(sleeve, 6);
  ctx.lineTo(w - 6, h / 2);
  ctx.lineTo(sleeve, h - 6);
  ctx.closePath();
  ctx.fill();
  // stitched edge
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(sleeve + 10, 20);
  ctx.lineTo(w - 40, h / 2);
  ctx.lineTo(sleeve + 10, h - 20);
  ctx.stroke();
  ctx.setLineDash([]);
  // white sleeve
  ctx.fillStyle = '#F3F1EA';
  ctx.fillRect(4, 2, sleeve, h - 4);
  // lettering, shrunk to fit the taper
  ctx.fillStyle = ink;
  ctx.textBaseline = 'middle';
  let size = 84;
  const maxWidth = (w - sleeve) * 0.62;
  do {
    ctx.font = `900 ${size}px "Arial Black", Helvetica, Arial, sans-serif`;
    size -= 2;
  } while (ctx.measureText(text).width > maxWidth && size > 20);
  ctx.fillText(text, sleeve + 26, h / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export default function addCompanyPennants(scene) {
  const group = new THREE.Group();
  group.name = 'pennants';
  PENNANTS.forEach((pennant) => {
    const [u, y] = pennant.at;
    const scale = pennant.scale || 1;
    const length = LENGTH * scale;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(length, HEIGHT * scale),
      new THREE.MeshStandardMaterial({
        map: pennantTexture(pennant), transparent: true, alphaTest: 0.5, roughness: 0.95,
      }),
    );
    // faces into the room with its sleeve on the left as you look at it
    const onLeft = pennant.wall === 'left';
    mesh.rotation.set(0, onLeft ? Math.PI / 2 : 0, pennant.tilt);
    if (onLeft) mesh.position.set(WALL_OFFSET, y, u);
    else mesh.position.set(u, y, WALL_OFFSET);
    group.add(mesh);
    // a tack holding it up at the sleeve
    const tack = new THREE.Mesh(
      new THREE.SphereGeometry(0.006 * Math.sqrt(scale), 10, 8),
      new THREE.MeshStandardMaterial({ color: '#C9A227', metalness: 0.6, roughness: 0.4 }),
    );
    const sleeve = length / 2 - 0.012 * scale;
    const tackY = y - Math.sin(pennant.tilt) * sleeve;
    if (onLeft) tack.position.set(WALL_OFFSET + 0.004, tackY, u + sleeve);
    else tack.position.set(u - sleeve, tackY, WALL_OFFSET + 0.004);
    group.add(tack);
  });
  scene.add(group);
  return group;
}
