import * as THREE from 'three';
import paintAcacia, { ACACIA } from './woodGrain';

// Small acacia placard with white block letters, in the same style as the 3D
// title (Helvetica bold), leaning back on a wooden foot. Faces +x, base at
// y = 0. `lines` is [title, subtitle].
const FONT = 'Helvetica, Arial, sans-serif';
let count = 0; // each placard gets its own piece of wood

export default function makePlacard([title, subtitle], width = 0.1) {
  count += 1;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  paintAcacia(ctx, 0, 0, 640, 256, count);
  ctx.textAlign = 'center';
  // white letters with a darker side below them, like raised blocks
  const raised = (text, y, size, depth) => {
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.fillStyle = '#3B1D0B';
    for (let d = depth; d > 0; d--) ctx.fillText(text, 320 + d * 0.6, y + d, 590);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, 320, y, 590);
  };
  raised(title, 124, 82, 6);
  raised(subtitle, 196, 43, 3);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const height = width * (256 / 640);
  const wood = new THREE.MeshStandardMaterial({ color: ACACIA.edge, roughness: 0.7 });
  const placard = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.007, height, width),
    // BoxGeometry material order: +x (the face), -x, +y, -y, +z, -z
    [new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6 }), wood, wood, wood, wood, wood],
  );
  plate.position.y = height / 2 + 0.003;
  plate.rotation.z = 0.45; // leaning back on its foot
  placard.add(plate);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.007, width + 0.004), wood);
  foot.position.y = 0.0035;
  placard.add(foot);
  return placard;
}
