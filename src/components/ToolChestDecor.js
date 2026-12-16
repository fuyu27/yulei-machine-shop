import * as THREE from 'three';

// Decor for the rolling tool chest (ix_toolbench, the back-right corner): a
// pegboard of hand tools on its open side (the +x side, toward the room's open
// edge) and a C-clamp holding a small glue-up on its top. Built in code; the
// meshes join the tool chest's hotspot (see SceneSetup), so they light up and
// open the skills panel with it.

// The chest, in room meters (from the GLB's ix_toolbench bounds)
const SIDE_X = 2.887; // its +x side
const TOP_Y = 1.097; // top of the lid

// Pegboard on the side: z and y ranges, standing off the side a little
const BOARD = { z: [0.15, 0.56], y: [0.4, 0.96], t: 0.006, gap: 0.004 };
const BOARD_FACE_X = SIDE_X + BOARD.gap + BOARD.t;
const HOLE = 0.0254; // 1 inch peg hole grid

// Glue-up on the lid: two boards overhanging the front (the drawer handles end
// at z = 0.622) so the clamp can reach under them, and the clamp near the front.
const GLUE_UP = { x: [2.33, 2.65], z: [0.5, 0.7], t: 0.018 };
const CLAMP = { x: 2.5, z: 0.664 };

const mat = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const M = {
  steel: mat('#B9BEC4', 0.32, 0.85),
  darkSteel: mat('#4A4F55', 0.45, 0.7),
  peg: mat('#9DA3A9', 0.4, 0.8),
  wood: mat('#B07A45', 0.7),
  rubber: mat('#1E1E20', 0.9),
  grip: mat('#C8372D', 0.75),
  tape: mat('#F2C230', 0.5),
  clamp: mat('#2D5DA8', 0.5, 0.3), // blue, so it stands out against the red chest
  pine: mat('#7A5134', 0.75), // walnut
  pine2: mat('#E9D3A8', 0.8), // maple
};
const HANDLE_COLORS = ['#C8372D', '#F2C230', '#2F6DB5', '#2E8B57'];

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A flat shape in the side's plane: shape x runs along room +z, shape y is up,
// and it is `depth` thick, standing out from the pegboard.
function flat(shape, depth, material) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.y = -Math.PI / 2; // shape x -> room +z, extrusion -> room -x
  const holder = new THREE.Group();
  holder.add(mesh);
  mesh.position.x = depth; // so it spans x 0..depth in the holder
  return holder;
}

function cylinder(r, len, material, axis = 'y', segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, segments), material);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  return mesh;
}

// A peg sticking out of the board at (z, y), in the side group's coordinates
function peg(z, y) {
  const p = cylinder(0.0025, 0.028, M.peg, 'x', 8);
  p.position.set(0.014, y, z);
  return p;
}

function pegboard() {
  const w = BOARD.z[1] - BOARD.z[0];
  const h = BOARD.y[1] - BOARD.y[0];
  const px = 600;
  const face = canvasTexture(px, Math.round((px * h) / w), (ctx, cw, ch) => {
    ctx.fillStyle = '#A47B52';
    ctx.fillRect(0, 0, cw, ch);
    const step = (HOLE / w) * cw;
    ctx.fillStyle = '#3B2A1C';
    for (let x = step / 2; x < cw; x += step) {
      for (let y = step / 2; y < ch; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, step * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  const edge = mat('#8E6843', 0.8);
  // BoxGeometry faces: +x (front, facing out), -x, +y, -y, +z, -z
  const board = new THREE.Mesh(new THREE.BoxGeometry(BOARD.t, h, w), [new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), edge, edge, edge, edge, edge]);
  board.position.set(-BOARD.t / 2, (BOARD.y[0] + BOARD.y[1]) / 2, (BOARD.z[0] + BOARD.z[1]) / 2);
  return board;
}

// Combination wrench hanging from its ring end on a peg at (z, y)
function wrench(z, y, len) {
  const g = new THREE.Group();
  const ring = len * 0.085;
  const open = len * 0.1;
  const t = 0.005;
  const ringShape = new THREE.Shape().absarc(0, 0, ring, 0, Math.PI * 2, false);
  ringShape.holes.push(new THREE.Path().absarc(0, 0, ring * 0.55, 0, Math.PI * 2, true));
  const ringMesh = flat(ringShape, t, M.steel);
  g.add(ringMesh);

  const shaftLen = len - ring - open;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(t * 0.8, shaftLen, ring * 0.75), M.steel);
  shaft.position.set(t / 2, -ring - shaftLen / 2 + ring * 0.2, 0);
  g.add(shaft);

  // open end: a C with its mouth pointing down and a little to the side
  const cy = -len + open;
  const tilt = 0.26;
  const gap = 0.65;
  const openShape = new THREE.Shape();
  const a0 = -Math.PI / 2 + gap + tilt;
  const a1 = -Math.PI / 2 - gap + tilt + Math.PI * 2;
  openShape.absarc(0, cy, open, a0, a1, false);
  openShape.absarc(0, cy, open * 0.5, a1, a0, true);
  g.add(flat(openShape, t, M.steel));

  g.position.set(0.006, y, z);
  return [g, peg(z, y + ring * 0.1)];
}

function hammer(z, y) {
  const g = new THREE.Group();
  const handleLen = 0.3;
  const handle = cylinder(0.0115, handleLen, M.wood);
  handle.position.y = -handleLen / 2;
  g.add(handle);
  const grip = cylinder(0.0135, 0.11, M.rubber);
  grip.position.y = -handleLen + 0.06;
  g.add(grip);
  // head along z: striking face on one end, claw on the other
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.07), M.darkSteel);
  head.position.y = 0.012;
  g.add(head);
  const face = cylinder(0.016, 0.03, M.darkSteel, 'z');
  face.position.set(0, 0.012, 0.045);
  g.add(face);
  [-1, 1].forEach((side) => {
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.06), M.darkSteel);
    prong.position.set(side * 0.006, 0.0, -0.058);
    prong.rotation.x = -0.45;
    g.add(prong);
  });
  g.position.set(0.016, y, z);
  // it rests on two pegs under the head
  return [g, peg(z - 0.022, y - 0.006), peg(z + 0.022, y - 0.006)];
}

function screwdrivers(z0, y) {
  const parts = [];
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.2), M.darkSteel);
  rack.position.set(0.02, y, z0 + 0.1);
  parts.push(rack);
  [0.13, 0.11, 0.15, 0.1].forEach((shaftLen, i) => {
    const z = z0 + 0.03 + i * 0.047;
    const r = 0.011 - (i % 2) * 0.0015;
    const handle = cylinder(r, 0.085, mat(HANDLE_COLORS[i], 0.55), 'y', 12);
    handle.position.set(0.024, y + 0.006 + 0.0425, z);
    const shaft = cylinder(0.0028, shaftLen, M.steel, 'y', 8);
    shaft.position.set(0.024, y - shaftLen / 2, z);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.001, 0.012, 0.006), M.steel);
    tip.position.set(0.024, y - shaftLen - 0.004, z);
    parts.push(handle, shaft, tip);
  });
  return parts;
}

// Pliers hanging jaws-up, the peg between the handles just under the pivot
function pliers(z, y) {
  const g = new THREE.Group();
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    const handle = cylinder(0.0045, 0.12, M.darkSteel, 'y', 10);
    handle.position.y = -0.06;
    arm.add(handle);
    const grip = cylinder(0.0075, 0.085, M.grip, 'y', 10);
    grip.position.y = -0.08;
    arm.add(grip);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.008), M.darkSteel);
    jaw.position.set(0, 0.025, -side * 0.003);
    jaw.rotation.x = side * 0.08;
    arm.add(jaw);
    arm.rotation.x = side * 0.17;
    g.add(arm);
  });
  const pivot = cylinder(0.008, 0.012, M.steel, 'x', 12);
  g.add(pivot);
  g.position.set(0.014, y, z);
  return [g, peg(z, y - 0.03)];
}

function tapeMeasure(z, y) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 28), M.tape);
  body.rotation.z = Math.PI / 2; // round faces toward the viewer
  g.add(body);
  const label = cylinder(0.018, 0.031, M.rubber, 'x', 24);
  g.add(label);
  const exit = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.02), M.tape);
  exit.position.set(0, -0.02, 0.022);
  g.add(exit);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.002), M.steel);
  tab.position.set(0, -0.022, 0.033);
  g.add(tab);
  g.position.set(0.022, y, z);
  return [g, peg(z, y + 0.03)];
}

function sideTools() {
  const side = new THREE.Group();
  side.name = 'toolchest_pegboard';
  side.position.x = BOARD_FACE_X;
  side.add(pegboard());
  side.add(...screwdrivers(0.18, 0.9));
  side.add(...hammer(0.485, 0.905));
  side.add(...wrench(0.2, 0.71, 0.22));
  side.add(...wrench(0.25, 0.71, 0.19));
  side.add(...wrench(0.295, 0.71, 0.16));
  side.add(...pliers(0.37, 0.7));
  side.add(...tapeMeasure(0.485, 0.5));
  return side;
}

// C-clamp with its screw pointing up, gripping the glue-up's overhang
function cClamp() {
  const g = new THREE.Group();
  const top = TOP_Y + GLUE_UP.t * 2; // top of the glue-up
  const pad = 0.006;
  const reach = 0.014; // screw showing between the pad and the frame
  const base = TOP_Y - pad - reach; // top of the frame's lower arm
  const H = top - base; // the frame's opening
  const D = 0.045; // throat
  const t = 0.014; // frame thickness
  const lip = 0.014;
  const shape = new THREE.Shape([
    new THREE.Vector2(-lip, H),
    new THREE.Vector2(D, H),
    new THREE.Vector2(D, 0),
    new THREE.Vector2(-lip, 0),
    new THREE.Vector2(-lip, -t),
    new THREE.Vector2(D + t, -t),
    new THREE.Vector2(D + t, H + t),
    new THREE.Vector2(-lip, H + t),
  ]);
  const frameDepth = 0.014;
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: frameDepth, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }),
    M.clamp,
  );
  frame.geometry.translate(0, 0, -frameDepth / 2);
  frame.rotation.y = -Math.PI / 2; // shape x -> room +z
  g.add(frame);

  const boss = cylinder(0.011, t + 0.004, M.clamp, 'y', 20);
  boss.position.y = -t / 2;
  g.add(boss);
  const screwLen = reach + t + 0.045;
  const screw = cylinder(0.0045, screwLen, M.steel, 'y', 12);
  screw.position.y = reach - screwLen / 2;
  g.add(screw);
  const swivel = cylinder(0.012, pad, M.darkSteel, 'y', 20);
  swivel.position.y = reach + pad / 2;
  g.add(swivel);
  const tBar = cylinder(0.0035, 0.075, M.steel, 'x', 10);
  tBar.position.y = -t - 0.04;
  g.add(tBar);
  [-1, 1].forEach((s) => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 8), M.steel);
    knob.position.set(s * 0.0375, -t - 0.04, 0);
    g.add(knob);
  });

  g.position.set(CLAMP.x, base, CLAMP.z);
  return g;
}

function glueUp() {
  const g = new THREE.Group();
  g.name = 'toolchest_glueup';
  const len = GLUE_UP.x[1] - GLUE_UP.x[0];
  const depth = GLUE_UP.z[1] - GLUE_UP.z[0];
  [M.pine, M.pine2].forEach((m, i) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(len, GLUE_UP.t, depth), m);
    board.position.set((GLUE_UP.x[0] + GLUE_UP.x[1]) / 2 + (i ? 0.012 : 0), TOP_Y + GLUE_UP.t * (i + 0.5), (GLUE_UP.z[0] + GLUE_UP.z[1]) / 2 - (i ? 0.006 : 0));
    g.add(board);
  });
  g.add(cClamp());
  return g;
}

export default function addToolChestDecor(scene) {
  const decor = new THREE.Group();
  decor.name = 'toolchest_decor';
  decor.add(sideTools());
  decor.add(glueUp());
  scene.add(decor);
  return decor;
}
