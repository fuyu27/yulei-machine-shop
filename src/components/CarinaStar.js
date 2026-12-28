import * as THREE from 'three';
import makePlacard from './Placard';
import { cubbyFloorPoint, CUBBY_WIDTH } from './ShelfLayout';

// Carina Star (ix_carina_star): the puffy, frosted 3D printed star with a
// round screen that points back to the car, standing in the last top-row
// cubby of the project shelf with its little car unit (the snap-together box
// with a star on the lid) in front, on the left of the soldering corner that
// fills the rest of the cubby (SolderBench.js). The screen cycles through the real
// screens from the firmware (public/images/CarinaStar/screens/).
// Built at real size in meters (the star is about 107 mm across and 30 mm
// thick) and scaled up so it reads from the shelf view. The star is drawn
// facing +z, then turned to face out of the shelf (room +x).
const CUBBY = ['top', 3];
const DEPTH_X = 0.235; // how far into the cubby (room x) the star stands
const SCALE = 1.8;
const SIDE_Z = 0.075; // left of the cubby's center, leaving room for the bench
const LEAN = 0.16; // leaning back a little, as if propped up
const SCREEN_SECONDS = 2.6; // per screen
const SCREENS = ['hello', 'just-parked', 'car-saved', 'go-this-way', 'turn-right', 'you-made-it', 'enjoy-the-ride'];

const R_OUT = 0.05; // star tip radius (before rounding)
const R_IN = 0.029; // between the arms, fat arms like the case
const BODY_T = 0.022; // extrusion depth, plus the bevel on each side
const BEVEL = 0.005;
const WINDOW_R = 0.017; // the screen window is 34 mm
const BEZEL_R = 0.0205;

// a five-point star with rounded tips and valleys: corners are cut and joined
// with quadratic curves through the original corner
function roundedStar() {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R_IN : R_OUT;
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  const shape = new THREE.Shape();
  const cut = (p, q, k) => p.clone().lerp(q, k);
  pts.forEach((p, i) => {
    const prev = pts[(i + 9) % 10];
    const next = pts[(i + 1) % 10];
    const k = i % 2 ? 0.22 : 0.3; // tips rounder than the valleys
    const a = cut(p, prev, k);
    const b = cut(p, next, k);
    if (i === 0) shape.moveTo(a.x, a.y);
    else shape.lineTo(a.x, a.y);
    shape.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  shape.closePath();
  return shape;
}

function makeStar() {
  const star = new THREE.Group();
  const frosted = new THREE.MeshStandardMaterial({ color: '#ECEEF3', roughness: 0.55, metalness: 0, transparent: true, opacity: 0.94 });
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedStar(), { depth: BODY_T, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 10 }),
    frosted,
  );
  body.position.z = -BODY_T - BEVEL; // front face at z = 0
  star.add(body);

  // the seam between the two printed halves
  const seam = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedStar(), { depth: 0.0012, bevelEnabled: true, bevelThickness: 0, bevelSize: BEVEL + 0.0004, bevelSegments: 1, curveSegments: 10 }),
    new THREE.MeshStandardMaterial({ color: '#C9CDD6', roughness: 0.6 }),
  );
  seam.position.z = -BODY_T * 0.62;
  star.add(seam);

  // screen: a dark bezel ring and the round display, lit from inside
  const bezel = new THREE.Mesh(new THREE.CircleGeometry(BEZEL_R, 48), new THREE.MeshStandardMaterial({ color: '#2A2D38', roughness: 0.35 }));
  bezel.position.z = 0.0004;
  star.add(bezel);
  const loader = new THREE.TextureLoader();
  const textures = SCREENS.map((name) => {
    const tex = loader.load(`/images/CarinaStar/screens/${name}.jpg`);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
  const screenMat = new THREE.MeshBasicMaterial({ map: textures[0], toneMapped: false });
  const screen = new THREE.Mesh(new THREE.CircleGeometry(WINDOW_R, 48), screenMat);
  screen.position.z = 0.0008;
  let shown = 0;
  screen.onBeforeRender = () => {
    const i = Math.floor(performance.now() / 1000 / SCREEN_SECONDS) % textures.length;
    if (i !== shown) {
      shown = i;
      screenMat.map = textures[i];
    }
  };
  star.add(screen);

  // lanyard: a loop of cord through the hole in the right tip
  const tip = new THREE.Vector3(Math.cos(Math.PI / 2 - (2 * Math.PI) / 5) * R_OUT * 0.82, Math.sin(Math.PI / 2 - (2 * Math.PI) / 5) * R_OUT * 0.82, -BODY_T / 2);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0012, 8, 32), new THREE.MeshStandardMaterial({ color: '#B9A3E3', roughness: 0.7 }));
  cord.position.copy(tip).add(new THREE.Vector3(0.011, -0.002, 0));
  cord.rotation.set(0.5, 0.9, 0); // turned a little so the loop reads from the front
  star.add(cord);
  return star;
}

// the car unit: a small rounded box with a star raised on its lid and a USB-C slot
function makeCarUnit() {
  const unit = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: '#E9EBF0', roughness: 0.5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.0272, 0.0116, 0.0228), white);
  box.position.y = 0.0058;
  unit.add(box);
  const lidStar = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.0034 : 0.0078;
    if (i === 0) lidStar.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else lidStar.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const raised = new THREE.Mesh(new THREE.ExtrudeGeometry(lidStar, { depth: 0.0008, bevelEnabled: false }), white);
  raised.rotation.x = -Math.PI / 2;
  raised.position.y = 0.0116;
  unit.add(raised);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.0006, 0.0032, 0.009), new THREE.MeshStandardMaterial({ color: '#1A1A1E' }));
  slot.position.set(0.0137, 0.0058, 0);
  unit.add(slot);
  return unit;
}

export default function addCarinaStar(scene) {
  const group = new THREE.Group();
  group.name = 'ix_carina_star';
  const [row, i] = CUBBY;
  const floor = cubbyFloorPoint(row, i, DEPTH_X);

  // stand the star on its two bottom points, screen out toward the room
  const holder = new THREE.Group();
  const star = makeStar();
  star.rotation.x = -LEAN;
  holder.add(star);
  holder.rotation.y = Math.PI / 2;
  holder.scale.setScalar(SCALE);
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(holder);
  holder.position.set(floor.x - (box.min.x + box.max.x) / 2, floor.y - box.min.y, floor.z + SIDE_Z - (box.min.z + box.max.z) / 2);
  group.add(holder);

  const unit = makeCarUnit();
  unit.scale.setScalar(SCALE);
  unit.position.set(floor.x + 0.13, floor.y, floor.z + 0.02);
  unit.rotation.y = 0.5;
  group.add(unit);

  const placard = makePlacard(['CARINA STAR', 'a star that finds your car']);
  placard.position.set(floor.x + 0.17, floor.y, floor.z + CUBBY_WIDTH / 2 - 0.08);
  placard.rotation.y = -0.25;
  group.add(placard);

  scene.add(group);
  return group;
}
