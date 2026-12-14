import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';

// Top-to-bottom lines of the title and their text sizes (world units).
const LINES = [
  { text: "YULEI'S MACHINE", size: 0.24 },
  { text: 'SHOP', size: 0.24 },
  { text: '(PORTFOLIO)', size: 0.17 },
];
const LINE_GAP = 0.11;

// The title is pinned in the room like a sign: it lies in the plane of the
// back wall (z = 0, facing into the room) up near the top of the wall, just
// past the wall's right end. On phones the screen is too narrow for that, so
// it sits on the same plane above the back wall instead. Left-aligned; these
// are the world positions of the top-left corner of the text block, and the
// block is scaled to the given width (meters).
const WALL_TOP_Y = 2.29;
const isNarrow = () => window.innerWidth <= 768;
const PLACEMENT = () => (isNarrow()
  ? { x: -0.5, top: 4.4, width: 2.8 } // above the back wall
  : { x: 3.25, top: WALL_TOP_Y, width: 2.1 }); // beside the back wall, top flush with it

// Two materials, matching TextGeometry's groups: the letter faces get a
// bright, self-lit white so they read clearly from the front whatever the
// scene lighting; the extruded sides stay normally shaded for depth.
export const makeTitleMaterial = () => [
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.55,
    metalness: 0.05,
    roughness: 0.5,
  }),
  new THREE.MeshStandardMaterial({
    color: 0xd9d9d9,
    metalness: 0.3,
    roughness: 0.4,
  }),
];

export const loadTitleFont = () => new FontLoader().parse(helvetikerBold);

export function makeTextMesh(text, size, font, material) {
  const geometry = new TextGeometry(text, {
    font,
    size,
    height: size * 0.25,
    curveSegments: 8,
    bevelEnabled: true,
    bevelThickness: size * 0.03,
    bevelSize: size * 0.02,
    bevelSegments: 2,
  });
  // Left-align: shift so the line's left edge and baseline sit at the
  // group's local origin (x=0, y=0), with its back face at z = 0.
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  geometry.translate(-bb.min.x, -bb.min.y, -bb.min.z);
  return new THREE.Mesh(geometry, material);
}

function addTitleText(scene) {
  const font = loadTitleFont();

  const material = makeTitleMaterial();

  const group = new THREE.Group();

  // Stack bottom-up; every line shares the group's left edge (local x = 0).
  let baseline = 0;
  [...LINES].reverse().forEach(({ text, size }) => {
    const mesh = makeTextMesh(text, size, font, material);
    mesh.position.y = baseline;
    group.add(mesh);
    baseline += size + LINE_GAP;
  });

  const box = new THREE.Box3().setFromObject(group);
  const { x, top, width } = PLACEMENT();
  const scale = width / (box.max.x - box.min.x);
  group.scale.setScalar(scale);
  // group origin is the block's lower-left corner; put its top at `top`
  group.position.set(x, top - box.max.y * scale, 0.002);

  scene.add(group);
  return group;
}

export default addTitleText;
