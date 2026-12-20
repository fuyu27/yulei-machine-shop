import * as THREE from 'three';
import { cubbyFloorPoint, CUBBY_WIDTH } from './ShelfLayout';

// Decor for the shelf's cubbies, not clickable: electronics clutter behind
// the embedded board (wire spools, loose coils, a breadboard, a multimeter,
// a parts organizer), like the electronics cubby in the real room, and a
// classic red tin cantilever toolbox in the empty bottom cubby. Built in room
// space (meters) once the shelf has been enlarged.
const EMBEDDED_CUBBY = ['top', 2];
const TOOLBOX_CUBBY = ['bottom', 1];
const MBOT_CUBBY = ['top', 1];

function mesh(geometry, material, pos, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}
const box = (size, material, pos, rot) => mesh(new THREE.BoxGeometry(...size), material, pos, rot);

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// solderless breadboard: white, two red/blue rails each side, rows of holes
const breadboardTexture = () => canvasTexture(256, 160, (ctx, w, h) => {
  ctx.fillStyle = '#F2F0EA';
  ctx.fillRect(0, 0, w, h);
  [[8, '#D33'], [22, '#36C'], [h - 22, '#D33'], [h - 8, '#36C']].forEach(([y, c]) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(w - 6, y); ctx.stroke();
  });
  ctx.fillStyle = '#8A8A86';
  for (let x = 10; x < w - 6; x += 8) {
    for (let y = 36; y < h - 36; y += 8) if (Math.abs(y - h / 2) > 6) ctx.fillRect(x, y, 3, 3);
    ctx.fillRect(x, 13, 3, 3);
    ctx.fillRect(x, h - 17, 3, 3);
  }
  ctx.fillStyle = '#D8D5CC';
  ctx.fillRect(0, h / 2 - 3, w, 6);
});

// multimeter face: screen and dial
const multimeterTexture = () => canvasTexture(128, 256, (ctx, w, h) => {
  ctx.fillStyle = '#F2C230';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2A2A2A';
  ctx.fillRect(12, 12, w - 24, h - 24);
  ctx.fillStyle = '#B9C7A8';
  ctx.fillRect(22, 24, w - 44, 50);
  ctx.fillStyle = '#2A2A2A';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('3.30', 30, 62);
  ctx.fillStyle = '#4A4A4A';
  ctx.beginPath(); ctx.arc(w / 2, 150, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#DDD';
  ctx.fillRect(w / 2 - 3, 118, 6, 30);
  [[36, 222, '#C22'], [92, 222, '#111']].forEach(([x, y, c]) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  });
});

// a spool of hookup wire, standing on one flange
function spool(color) {
  const group = new THREE.Group();
  const flange = new THREE.MeshStandardMaterial({ color: '#1E1E20', roughness: 0.5 });
  const wire = new THREE.MeshStandardMaterial({ color, roughness: 0.35 });
  group.add(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 24), flange, [0, 0.002, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 24), flange, [0, 0.036, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.03, 24), wire, [0, 0.019, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.042, 12), flange, [0, 0.019, 0]));
  return group;
}

// a loose coil of wire lying flat: a few slightly offset loops
function coil(color, radius = 0.045) {
  const group = new THREE.Group();
  const wire = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const loop = mesh(new THREE.TorusGeometry(radius - i * 0.002, 0.0028, 6, 40), wire,
      [i * 0.003, 0.003 + i * 0.0045, -i * 0.002], [Math.PI / 2 + i * 0.05, 0, i * 0.4]);
    group.add(loop);
  }
  return group;
}

export function addElectronicsClutter(scene) {
  const [row, i] = EMBEDDED_CUBBY;
  const floor = cubbyFloorPoint(row, i, 0);
  const z0 = floor.z;
  const y = floor.y;
  const group = new THREE.Group();
  group.name = 'shelf_electronics';

  // spools along the back: red, black, yellow
  [['#C62828', 0.11], ['#202022', 0.04], ['#F2B705', -0.03]].forEach(([color, dz], k) => {
    const s = spool(color);
    s.position.set(0.075 + (k % 2) * 0.012, y, z0 + dz);
    group.add(s);
  });
  // a fourth, green, lying on its side on top of the others
  const lying = spool('#2E8B57');
  lying.position.set(0.085, y + 0.075, z0 + 0.075);
  lying.rotation.set(0, 0.3, Math.PI / 2);
  group.add(lying);

  // loose coils at the back right
  const c1 = coil('#1565C0');
  c1.position.set(0.1, y, z0 - 0.11);
  group.add(c1);
  const c2 = coil('#E65100', 0.038);
  c2.position.set(0.11, y + 0.018, z0 - 0.1);
  group.add(c2);

  // breadboard propped against the back
  const bb = box([0.006, 0.055, 0.085],
    [new THREE.MeshStandardMaterial({ map: breadboardTexture(), roughness: 0.6 }),
      ...Array(5).fill(new THREE.MeshStandardMaterial({ color: '#EDEBE4', roughness: 0.6 }))],
    [0.045, y + 0.027, z0 - 0.02], [0, 0, -0.25]);
  group.add(bb);

  // multimeter leaning at the right side
  const face = new THREE.MeshStandardMaterial({ map: multimeterTexture(), roughness: 0.5 });
  const yellow = new THREE.MeshStandardMaterial({ color: '#F2C230', roughness: 0.5 });
  group.add(box([0.024, 0.1, 0.05], [face, yellow, yellow, yellow, yellow, yellow],
    [0.16, y + 0.048, z0 - CUBBY_WIDTH / 2 + 0.04], [0, 0.35, -0.2]));
  // its probe leads trailing out
  [['#C62828', 0.012], ['#151515', -0.006]].forEach(([color, dz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.17, y + 0.012, z0 - CUBBY_WIDTH / 2 + 0.05 + dz),
      new THREE.Vector3(0.22, y + 0.004, z0 - 0.09 + dz),
      new THREE.Vector3(0.2, y + 0.004, z0 - 0.04 + dz * 2),
      new THREE.Vector3(0.27, y + 0.004, z0 - 0.06),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.002, 5, false),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5 })));
  });

  // clear parts organizer at the back left, little colored parts inside
  const organizer = new THREE.Group();
  organizer.add(box([0.07, 0.045, 0.09], new THREE.MeshStandardMaterial({
    color: '#DDE6EE', roughness: 0.15, transparent: true, opacity: 0.45,
  }), [0, 0.0225, 0]));
  ['#E53935', '#43A047', '#1E88E5', '#FDD835', '#8E24AA', '#FB8C00'].forEach((color, k) => {
    organizer.add(box([0.018, 0.01, 0.018], new THREE.MeshStandardMaterial({ color, roughness: 0.5 }),
      [-0.017 + (k % 2) * 0.034, 0.006, -0.03 + Math.floor(k / 2) * 0.03]));
  });
  organizer.position.set(0.06, y, z0 + CUBBY_WIDTH / 2 - 0.05);
  group.add(organizer);

  scene.add(group);
  return group;
}

// classic red tin cantilever toolbox with a folding handle and latches
export function addTinToolbox(scene) {
  const [row, i] = TOOLBOX_CUBBY;
  const floor = cubbyFloorPoint(row, i, 0.22);
  const red = new THREE.MeshStandardMaterial({ color: '#C8242B', metalness: 0.45, roughness: 0.35 });
  const darkRed = new THREE.MeshStandardMaterial({ color: '#8E1A1F', metalness: 0.45, roughness: 0.4 });
  const steel = new THREE.MeshStandardMaterial({ color: '#C9CDD2', metalness: 0.85, roughness: 0.25 });
  const black = new THREE.MeshStandardMaterial({ color: '#1A1A1A', roughness: 0.5 });

  const L = 0.3; // along the shelf (z)
  const D = 0.14; // depth (x)
  const H = 0.12;
  const toolbox = new THREE.Group();
  toolbox.name = 'shelf_toolbox';
  // body with a rolled lip, and the two lid halves meeting at a ridge
  toolbox.add(box([D, H, L], red, [0, H / 2, 0]));
  toolbox.add(box([D + 0.006, 0.008, L + 0.006], darkRed, [0, H, 0]));
  [-1, 1].forEach((s) => {
    toolbox.add(box([D / 2 + 0.004, 0.006, L + 0.004], red, [s * D / 4, H + 0.012, 0], [0, 0, -s * 0.22]));
  });
  // embossed ribs along the front
  [0.03, 0.06, 0.09].forEach((y) => toolbox.add(box([0.003, 0.006, L - 0.04], darkRed, [D / 2 + 0.001, y, 0])));
  // latches
  [-1, 1].forEach((s) => {
    toolbox.add(box([0.006, 0.03, 0.03], steel, [D / 2 + 0.004, H - 0.008, s * L * 0.32]));
  });
  // folding handle: two posts and a grip
  [-1, 1].forEach((s) => toolbox.add(box([0.012, 0.03, 0.008], steel, [0, H + 0.03, s * 0.07])));
  toolbox.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 12), black, [0, H + 0.048, 0], [Math.PI / 2, 0, 0]));

  toolbox.position.set(floor.x, floor.y, floor.z);
  toolbox.rotation.y = 0.12;
  scene.add(toolbox);
  return toolbox;
}

// A hardcover book: cover art on +x, spine on +z, page edges elsewhere.
// Size: t thick (x), h tall (y), w wide (z).
function book({ title, subtitle, author, cover, ink, band, t = 0.032, h = 0.21, w = 0.16 }) {
  const coverTex = canvasTexture(320, 420, (ctx, cw, ch) => {
    ctx.fillStyle = cover;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, cw, 26);
    ctx.fillRect(0, ch - 70, cw, 70);
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.font = 'bold 40px Georgia, serif';
    title.forEach((line, k) => ctx.fillText(line, 22, 96 + k * 46));
    ctx.font = 'italic 18px Georgia, serif';
    subtitle.forEach((line, k) => ctx.fillText(line, 22, 112 + title.length * 46 + k * 22));
    ctx.fillStyle = cover;
    ctx.font = 'bold 18px Helvetica, Arial, sans-serif';
    ctx.fillText(author, 22, ch - 28);
  });
  const spineTex = canvasTexture(420, 64, (ctx, cw, ch) => {
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = cover;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title.join(' ').toUpperCase(), 16, ch / 2);
  });
  spineTex.center.set(0.5, 0.5);
  spineTex.rotation = -Math.PI / 2;
  const pages = new THREE.MeshStandardMaterial({ color: '#F3EEDF', roughness: 0.9 });
  const board = new THREE.MeshStandardMaterial({ color: band, roughness: 0.7 });
  return new THREE.Mesh(new THREE.BoxGeometry(t, h, w), [
    new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.6 }), // +x cover
    board, // -x back cover
    pages, pages, // top, bottom edges
    new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.6 }), // +z spine
    pages, // -z fore edge
  ]);
}

// "Making Embedded Systems" standing against the back of the embedded
// cubby, and "Design Patterns" standing beside the MBot.
export function addShelfBooks(scene) {
  const group = new THREE.Group();
  group.name = 'shelf_books_extra';

  const embedded = book({
    title: ['Making', 'Embedded', 'Systems'],
    subtitle: ['Design Patterns for', 'Great Software'],
    author: 'ELECIA WHITE',
    cover: '#F4F1EA', ink: '#1F2A44', band: '#B3261E',
  });
  const [er, ei] = EMBEDDED_CUBBY;
  const e = cubbyFloorPoint(er, ei, 0.03);
  embedded.position.set(e.x, e.y + 0.105, e.z - 0.095);
  embedded.rotation.set(0, 0, -0.08); // leaning back on the wall
  group.add(embedded);

  const patterns = book({
    title: ['Design', 'Patterns'],
    subtitle: ['Elements of Reusable', 'Object-Oriented Software'],
    author: 'GAMMA · HELM · JOHNSON · VLISSIDES',
    cover: '#1E3A5F', ink: '#F4F1EA', band: '#C9A227', t: 0.036, h: 0.23, w: 0.18,
  });
  const [mr, mi] = MBOT_CUBBY;
  const m = cubbyFloorPoint(mr, mi, 0.2);
  // upright against the cubby's left wall, spine out to the front
  patterns.position.set(m.x, m.y + 0.115, m.z + CUBBY_WIDTH / 2 - 0.03);
  patterns.rotation.set(0.06, Math.PI / 2, 0);
  group.add(patterns);

  scene.add(group);
  return group;
}
