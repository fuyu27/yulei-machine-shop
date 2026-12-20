import * as THREE from 'three';
import makePlacard from './Placard';

// Scale model of Geiger Guzzler, the radiation-mapping UGV from the H3D
// internship (ix_geiger_guzzler), modeled from a reference photo so the panel
// doesn't need real photos of it. Ackermann four-wheeler with two drilled
// aluminum decks on standoffs: the base with its battery and power button
// below, the Jetson AGX Orin dev kit and the STM32 board on top, and the
// Ouster OS0 LiDAR up on its own little tower in the middle.
// Built at real size (meters, local +x is the front) and shown at real size
// on the floor in front of the shelf, the most impactful project, facing the
// room's default view. Its decks are painted in bright colors and it gets its
// own yellow glow (see ModelViewer). Its placard stands on the floor beside it.
const POSITION = [1.0, 0.155, 2.45]; // on the rug: room x, y, z
const YAW = -Math.PI / 4; // front toward the default camera
const SCALE = 1;
const PLACARD_LOCAL = [0.33, 0, -0.17]; // in robot space: ahead and to its right
const PLACARD_YAW = 0.35; // turned a little toward the camera
const PLACARD_SIZE = 1.6; // bigger than the shelf placards, it's on the floor
// deck colors, bottom to top
const DECK_COLORS = { lower: '#3A86FF', upper: '#FFBE0B', lidar: '#FB5607' };

const L = 0.44; // deck length
const W = 0.27; // deck width
const WHEEL_R = 0.065;
const WHEEL_W = 0.045;
const AXLE_X = 0.165;
const TRACK = W / 2 + WHEEL_W / 2 + 0.012; // wheel center to the middle
const DECK1 = 0.1; // top of the lower deck
const DECK2 = 0.205; // top of the upper deck
const PLATE_T = 0.005;

function canvasTexture(w, h, draw, repeat = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  tex.anisotropy = 8;
  return tex;
}

// drilled aluminum plate: a grid of small holes
const plateTexture = () => canvasTexture(64, 64, (ctx, w, h) => {
  ctx.fillStyle = '#D9DCDF';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7C8187';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
}, [L / 0.025, W / 0.025]);

// the wheel's face: a dark rim with curved spokes around a hub
const rimTexture = () => canvasTexture(256, 256, (ctx, w, h) => {
  const c = w / 2;
  ctx.fillStyle = '#1B1B1D';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#5E6166';
  ctx.beginPath();
  ctx.arc(c, c, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26272A';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(c + Math.cos(a) * 58, c + Math.sin(a) * 58, 30, 12, a + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3A3C40';
  ctx.beginPath();
  ctx.arc(c, c, 24, 0, Math.PI * 2);
  ctx.fill();
});

// the Orin's lid: black with a fan grille of white radial slots
const fanTexture = () => canvasTexture(256, 256, (ctx, w, h) => {
  const c = w / 2;
  ctx.fillStyle = '#121214';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#D8D8D8';
  ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * 20, c + Math.sin(a) * 20);
    ctx.lineTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2C2C30';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);
});

// a little yellow radiation trefoil sticker (it's a radiation-mapping robot)
const trefoilTexture = () => canvasTexture(128, 128, (ctx, w, h) => {
  const c = w / 2;
  ctx.fillStyle = '#F5C518';
  ctx.beginPath();
  ctx.arc(c, c, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141414';
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.arc(c, c, 52, a - Math.PI / 6, a + Math.PI / 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#F5C518';
  ctx.beginPath();
  ctx.arc(c, c, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(c, c, 10, 0, Math.PI * 2);
  ctx.fill();
});

function box(size, material, pos, rot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}

function cylinder(r, h, material, pos, axis = 'y', segments = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segments), material);
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  mesh.position.set(...pos);
  return mesh;
}

function cable(points, material, radius = 0.0035) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, 6, false), material);
}

export default function addGeigerGuzzler(scene) {
  const robot = new THREE.Group();
  robot.name = 'ix_geiger_guzzler';
  robot.position.set(...POSITION);
  robot.rotation.y = YAW;
  robot.scale.setScalar(SCALE);

  // drilled plates, each deck a different color (the texture tints)
  const plateTex = plateTexture();
  const deckMaterial = (color) => new THREE.MeshStandardMaterial({ map: plateTex, color, metalness: 0.3, roughness: 0.45 });
  const lowerDeck = deckMaterial(DECK_COLORS.lower);
  const upperDeck = deckMaterial(DECK_COLORS.upper);
  const lidarDeck = deckMaterial(DECK_COLORS.lidar);
  const alu = new THREE.MeshStandardMaterial({ color: '#C7CBD0', metalness: 0.8, roughness: 0.3 });
  const black = new THREE.MeshStandardMaterial({ color: '#17171A', roughness: 0.55 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#141415', roughness: 0.9 });
  const darkGrey = new THREE.MeshStandardMaterial({ color: '#2E3034', roughness: 0.5, metalness: 0.3 });
  const pcb = new THREE.MeshStandardMaterial({ color: '#1F6B3A', roughness: 0.6 });
  const lipo = new THREE.MeshStandardMaterial({ color: '#8C2F2F', roughness: 0.5 });
  const blueGlow = new THREE.MeshStandardMaterial({ color: '#2B6BFF', emissive: '#2B6BFF', emissiveIntensity: 1.6 });
  const wire = new THREE.MeshStandardMaterial({ color: '#0E0E10', roughness: 0.7 });

  // wheels: tires with spoked rim faces; the front pair steered a little
  // (Ackermann: the inside wheel turns more)
  const rimFace = new THREE.MeshStandardMaterial({ map: rimTexture(), roughness: 0.5, metalness: 0.4 });
  [[AXLE_X, 1, 0.3], [AXLE_X, -1, 0.22], [-AXLE_X, 1, 0], [-AXLE_X, -1, 0]].forEach(([x, s, steer]) => {
    const wheel = new THREE.Group();
    // CylinderGeometry groups: side, top, bottom
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, WHEEL_W, 32), [rubber, rimFace, rimFace]);
    tire.rotation.x = Math.PI / 2;
    wheel.add(tire);
    wheel.position.set(x, WHEEL_R, s * TRACK);
    wheel.rotation.y = steer;
    robot.add(wheel);
    robot.add(cylinder(0.006, TRACK - W / 2 + 0.01, alu, [x, WHEEL_R, s * (W / 2 + (TRACK - W / 2) / 2 - 0.005)], 'z', 10));
  });

  // the base under the lower deck: battery tray with a LiPo and the blue
  // power button glowing on the front
  robot.add(box([L - 0.12, 0.045, W - 0.08], darkGrey, [-0.01, DECK1 - PLATE_T - 0.0225, 0]));
  robot.add(box([0.12, 0.035, 0.07], lipo, [-0.03, DECK1 + 0.0175, -0.04]));
  const button = cylinder(0.012, 0.006, black, [L / 2 - 0.06, DECK1 - 0.03, 0.03], 'x');
  robot.add(button);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0018, 8, 24), blueGlow);
  ring.rotation.y = Math.PI / 2;
  ring.position.set(L / 2 - 0.056, DECK1 - 0.03, 0.03);
  robot.add(ring);

  // two decks on standoffs
  robot.add(box([L, PLATE_T, W], lowerDeck, [0, DECK1 - PLATE_T / 2, 0]));
  robot.add(box([L - 0.02, PLATE_T, W], upperDeck, [-0.01, DECK2 - PLATE_T / 2, 0]));
  [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, -1], [0, 1]].forEach(([fx, fz]) => {
    const x = fx * (L / 2 - 0.035);
    const z = fz * (W / 2 - 0.02);
    robot.add(cylinder(0.006, DECK2 - DECK1, alu, [x, (DECK1 + DECK2) / 2 - PLATE_T / 2, z], 'y', 8));
  });
  // a glow of blue LEDs between the decks
  robot.add(box([0.03, 0.006, 0.01], blueGlow, [0.05, DECK1 + 0.04, 0.06]));
  robot.add(box([0.02, 0.006, 0.008], blueGlow, [-0.08, DECK1 + 0.03, -0.09]));

  // Jetson AGX Orin dev kit at the back: black box with the fan grille on top
  const orin = new THREE.Group();
  const fanTop = new THREE.MeshStandardMaterial({ map: fanTexture(), roughness: 0.5 });
  // BoxGeometry material order: +x, -x, +y (top), -y, +z, -z
  orin.add(box([0.11, 0.072, 0.11], [black, black, fanTop, black, black, black], [0, 0.036, 0]));
  orin.add(box([0.014, 0.008, 0.004], blueGlow, [0.056, 0.02, 0.03]));
  orin.position.set(-L / 2 + 0.09, DECK2, 0.06);
  robot.add(orin);
  // carrier board and the STM32 base controller up front
  robot.add(box([0.08, 0.01, 0.09], pcb, [0.15, DECK2 + 0.005, -0.06]));
  robot.add(box([0.06, 0.012, 0.05], new THREE.MeshStandardMaterial({ color: '#2C4A8A', roughness: 0.6 }), [0.15, DECK2 + 0.006, 0.07]));
  robot.add(box([0.03, 0.008, 0.012], blueGlow, [0.15, DECK2 + 0.014, 0.07]));

  // LiDAR tower in the middle of the deck: four posts, a small plate, then the
  // Ouster OS0: black body under a finned aluminum heat sink
  const lidar = new THREE.Group();
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
    lidar.add(cylinder(0.0055, 0.075, alu, [a * 0.035, 0.0375, b * 0.035], 'y', 8));
  });
  lidar.add(box([0.09, PLATE_T, 0.09], lidarDeck, [0, 0.075 + PLATE_T / 2, 0]));
  const base = 0.075 + PLATE_T;
  lidar.add(cylinder(0.043, 0.035, black, [0, base + 0.0175, 0], 'y', 32));
  lidar.add(cylinder(0.043, 0.02, alu, [0, base + 0.045, 0], 'y', 32));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const fin = box([0.016, 0.028, 0.0025], alu, [Math.cos(a) * 0.036, base + 0.069, Math.sin(a) * 0.036]);
    fin.rotation.y = -a;
    lidar.add(fin);
  }
  lidar.position.set(0.02, DECK2, 0);
  robot.add(lidar);

  // the usual cable spaghetti between the Orin, the LiDAR and the boards
  robot.add(cable([[-0.1, DECK2 + 0.04, 0.03], [-0.04, DECK2 + 0.06, -0.07], [0.04, DECK2 + 0.05, -0.08], [0.12, DECK2 + 0.02, -0.06]], wire));
  robot.add(cable([[-0.15, DECK2 + 0.03, 0.1], [-0.02, DECK2 + 0.11, 0.09], [0.07, DECK2 + 0.09, 0.03], [0.04, DECK2 + 0.11, 0.0]], wire, 0.003));
  robot.add(cable([[0.12, DECK2 + 0.01, 0.06], [0.08, DECK2 + 0.04, 0.1], [-0.06, DECK2 + 0.02, 0.11]], new THREE.MeshStandardMaterial({ color: '#B22B2B', roughness: 0.6 }), 0.0025));

  // radiation sticker on the side of the upper deck
  const sticker = new THREE.Mesh(
    new THREE.CircleGeometry(0.018, 32),
    new THREE.MeshStandardMaterial({ map: trefoilTexture(), roughness: 0.5 }),
  );
  sticker.position.set(0.06, DECK1 + 0.05, W / 2 + 0.0015);
  robot.add(sticker);
  // a backing post for it, so it isn't floating
  robot.add(box([0.05, 0.05, 0.002], alu, [0.06, DECK1 + 0.05, W / 2]));

  scene.add(robot);
  robot.updateMatrixWorld(true);
  const placard = makePlacard(['GEIGER GUZZLER', 'H3D radiation-mapping UGV']);
  placard.position.set(...PLACARD_LOCAL);
  placard.rotation.y = PLACARD_YAW;
  placard.scale.setScalar(PLACARD_SIZE / SCALE);
  robot.add(placard);
  return robot;
}
