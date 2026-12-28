import * as THREE from 'three';
import { cubbyFloorPoint } from './ShelfLayout';

// The soldering corner around Carina Star, in the same cubby (decor, not
// clickable): a microscope, helping hands holding the red compass board under
// a magnifier, a soldering iron in its stand, solder, and the loose parts that
// went into the star (MOSFET board, LiPo, GPS, vibration motor, jumper wires)
// on a green cutting mat. Real size in meters. Local +x faces out of the
// shelf and local +z is left in the shelf view.
const CUBBY = ['top', 3];
const MAT_TOP = 0.003;

const std = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const STEEL = std('#C4C8CE', 0.3, 0.75);
const BLACK = std('#1C1D21', 0.5);
const IVORY = std('#E6E8EC', 0.4);
const DARK_GREY = std('#4A4E57', 0.45);

function mesh(geometry, material, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}
const box = (size, material, pos, rot) => mesh(new THREE.BoxGeometry(...size), material, pos, rot);
const disc = (r, h, material, pos, rot) => mesh(new THREE.CylinderGeometry(r, r, h, 24), material, pos, rot);

// a cylinder from point a to point b (r2 tapers the b end)
function rod(a, b, r, material, r2 = r) {
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, from.distanceTo(to), 16), material);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  return m;
}

function wire(points, color, r = 0.0012) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 32, r, 6, false), std(color));
}

function canvasMaterial(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.6 });
}

// self-healing cutting mat with its white grid
function cuttingMat() {
  const [d, w] = [0.36, 0.375];
  const top = canvasMaterial(512, 512, (ctx, cw, ch) => {
    ctx.fillStyle = '#1F7F74';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#A9D6CD';
    for (let i = 0; i <= 14; i++) {
      const at = 18 + i * 34;
      ctx.lineWidth = i % 7 ? 1 : 3;
      ctx.beginPath();
      ctx.moveTo(at, 18); ctx.lineTo(at, ch - 18);
      ctx.moveTo(18, at); ctx.lineTo(cw - 18, at);
      ctx.stroke();
    }
  });
  const side = std('#1F7F74');
  return box([d, MAT_TOP, w], [side, side, top, side, side, side], [0.25, MAT_TOP / 2, 0]);
}

// microscope seen in profile, eyepiece toward +z
function microscope() {
  const g = new THREE.Group();
  g.add(box([0.085, 0.018, 0.12], IVORY, [0, 0.009, 0]));
  g.add(disc(0.017, 0.012, DARK_GREY, [0, 0.024, 0.022])); // lamp
  // C-shaped arm from the base up and over to the tube
  const arm = new THREE.CatmullRomCurve3([[0.012, -0.036], [0.07, -0.05], [0.14, -0.047], [0.187, -0.02], [0.198, 0.012]]
    .map(([y, z]) => new THREE.Vector3(0, y, z)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 32, 0.0145, 12, false), IVORY));
  // stage with a little board on it, held by the arm
  g.add(box([0.08, 0.007, 0.085], BLACK, [0, 0.082, 0.012]));
  g.add(box([0.022, 0.002, 0.028], std('#2458B8'), [0, 0.0865, 0.022]));
  // focus knobs, facing out
  g.add(disc(0.018, 0.05, DARK_GREY, [0, 0.055, -0.045], [0, 0, Math.PI / 2]));
  g.add(disc(0.01, 0.066, STEEL, [0, 0.055, -0.045], [0, 0, Math.PI / 2]));
  // turret and objectives over the stage
  g.add(disc(0.021, 0.014, BLACK, [0, 0.166, 0.022]));
  g.add(rod([0, 0.16, 0.022], [0, 0.103, 0.022], 0.009, STEEL, 0.005));
  g.add(rod([0, 0.16, 0.03], [0, 0.128, 0.05], 0.008, STEEL, 0.005));
  g.add(rod([0, 0.16, 0.014], [0, 0.132, -0.006], 0.008, STEEL, 0.005));
  // head and tilted twin eyepieces
  g.add(disc(0.024, 0.036, IVORY, [0, 0.19, 0.022]));
  [-0.016, 0.016].forEach((x) => {
    g.add(rod([x, 0.2, 0.022], [x, 0.25, 0.066], 0.0115, IVORY));
    g.add(rod([x, 0.246, 0.0625], [x, 0.27, 0.0836], 0.0135, BLACK));
  });
  return g;
}

// SparkFun-red compass board / blue MOSFET board, flat, parts up
function redBoard() {
  const g = new THREE.Group();
  g.add(box([0.03, 0.002, 0.03], std('#C3202B'), [0, 0, 0]));
  g.add(box([0.006, 0.0025, 0.006], BLACK, [0, 0.002, 0]));
  [-1, 1].forEach((s) => g.add(box([0.006, 0.005, 0.012], BLACK, [0, 0.003, s * 0.011])));
  for (let i = 0; i < 6; i++) g.add(disc(0.0011, 0.0024, std('#E3C15A', 0.3, 0.6), [0.0125, 0.0002, -0.0125 + i * 0.005]));
  return g;
}
function mosfetBoard() {
  const g = new THREE.Group();
  g.add(box([0.034, 0.002, 0.05], std('#1F5FC4'), [0, 0.001, 0]));
  // screw terminals, two pairs
  [0.016, -0.016].forEach((z) => {
    g.add(box([0.013, 0.012, 0.015], std('#2F7BE0'), [0.008, 0.008, z]));
    [-0.0036, 0.0036].forEach((dz) => g.add(disc(0.0025, 0.001, STEEL, [0.008, 0.0143, z + dz])));
  });
  g.add(box([0.011, 0.004, 0.01], BLACK, [-0.008, 0.004, 0.006])); // the MOSFET
  g.add(box([0.004, 0.003, 0.004], std('#F2F2F2'), [-0.009, 0.0035, -0.008])); // LED
  return g;
}

// helping hands: heavy base, post, crossbar with an alligator clip at each
// end and a magnifier up front
function helpingHands() {
  const g = new THREE.Group();
  g.add(box([0.05, 0.014, 0.065], BLACK, [0, 0.007, 0]));
  g.add(rod([0, 0.012, 0], [0, 0.075, 0], 0.004, STEEL));
  g.add(rod([0, 0.075, -0.06], [0, 0.075, 0.06], 0.0032, STEEL));
  [-0.06, 0, 0.06].forEach((z) => {
    g.add(mesh(new THREE.SphereGeometry(0.007, 16, 12), STEEL, [0, 0.075, z]));
    g.add(box([0.012, 0.004, 0.011], STEEL, [-0.01, 0.075, z])); // wing nut
  });
  // clips reach forward and in, meeting at the board
  [-1, 1].forEach((s) => {
    g.add(rod([0, 0.075, s * 0.06], [0.03, 0.062, s * 0.038], 0.0028, STEEL));
    g.add(rod([0.026, 0.0635, s * 0.041], [0.05, 0.055, s * 0.013], 0.0055, STEEL, 0.0018));
  });
  const board = redBoard();
  board.position.set(0.055, 0.054, 0);
  board.rotation.z = -0.75; // tipped so its face shows
  g.add(board);
  // magnifier on its own arm, above the board
  g.add(rod([0, 0.075, 0], [0.012, 0.1, 0], 0.003, STEEL));
  const lens = new THREE.Group();
  lens.add(mesh(new THREE.TorusGeometry(0.032, 0.0028, 10, 48), STEEL));
  lens.add(mesh(new THREE.CircleGeometry(0.031, 40), new THREE.MeshStandardMaterial({
    color: '#DCEFF7', roughness: 0.05, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false,
  })));
  lens.position.set(0.024, 0.13, 0);
  lens.rotation.set(0, Math.PI / 2, 0);
  g.add(lens);
  return g;
}

// soldering iron resting in a coil holder, on a base with a yellow sponge
function ironStand() {
  const g = new THREE.Group();
  g.add(box([0.09, 0.012, 0.062], BLACK, [0, 0.006, 0]));
  g.add(box([0.036, 0.008, 0.044], std('#E8C53A', 0.95), [0.022, 0.014, 0]));
  // everything on the iron's axis, tilted back from tip to cord
  const iron = new THREE.Group();
  const coil = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const a = t * Math.PI * 2 * 8;
    const r = 0.012 + t * 0.005;
    coil.push(new THREE.Vector3(Math.cos(a) * r, 0.005 + t * 0.075, Math.sin(a) * r));
  }
  iron.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 280, 0.0013, 6, false), STEEL));
  iron.add(rod([0, 0.006, 0], [0, 0.024, 0], 0.001, STEEL, 0.004));
  iron.add(rod([0, 0.024, 0], [0, 0.085, 0], 0.004, STEEL));
  iron.add(rod([0, 0.085, 0], [0, 0.092, 0], 0.014, BLACK));
  iron.add(rod([0, 0.092, 0], [0, 0.125, 0], 0.0105, std('#F28C28', 0.6)));
  iron.add(rod([0, 0.125, 0], [0, 0.19, 0], 0.0095, std('#24479A'), 0.008));
  iron.position.set(-0.026, 0.012, 0);
  iron.rotation.z = 0.12;
  g.add(iron);
  g.add(wire([[-0.049, 0.199, 0], [-0.06, 0.23, 0.01], [-0.075, 0.19, 0.03], [-0.08, 0.06, 0.04], [-0.07, 0.004, 0.05]], '#1C1D21', 0.0025));
  return g;
}

function battery() {
  const label = canvasMaterial(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#C9CDD3';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1C1D21';
    ctx.translate(w / 2, h / 2);
    ctx.textAlign = 'center';
    ctx.font = 'bold 50px Helvetica, Arial, sans-serif';
    ctx.fillText('1000 mAh', 0, 6);
    ctx.font = '24px Helvetica, Arial, sans-serif';
    ctx.fillText('LiPo 3.7 V', 0, 42);
  });
  const g = new THREE.Group();
  // built with its label reading along x, then turned to face out
  const cell = box([0.05, 0.008, 0.032], [STEEL, STEEL, label, STEEL, STEEL, STEEL], [0, 0.004, 0]);
  cell.rotation.y = Math.PI / 2;
  g.add(cell);
  g.add(wire([[0, 0.005, 0.025], [0.008, 0.003, 0.038], [0.022, 0.002, 0.042]], '#C62828'));
  g.add(wire([[0.004, 0.005, 0.025], [0.004, 0.003, 0.04], [0.018, 0.002, 0.048]], '#1C1D21'));
  return g;
}

function solderSpool() {
  const g = new THREE.Group();
  const flange = std('#2B62B5');
  g.add(disc(0.022, 0.003, flange, [0, 0.0015, 0]));
  g.add(disc(0.018, 0.024, STEEL, [0, 0.015, 0]));
  g.add(disc(0.022, 0.003, flange, [0, 0.0285, 0]));
  g.add(disc(0.006, 0.0006, BLACK, [0, 0.0303, 0]));
  g.add(wire([[0.018, 0.015, 0], [0.034, 0.022, 0.01], [0.044, 0.008, 0.022], [0.052, 0.002, 0.016]], '#D5D8DC', 0.0009));
  return g;
}

export default function addSolderBench(scene) {
  const bench = new THREE.Group();
  bench.name = 'shelf_solder_bench';
  bench.add(cuttingMat());

  const place = (item, x, z, yaw = 0) => {
    item.position.set(x, MAT_TOP, z);
    item.rotation.y = yaw;
    bench.add(item);
  };
  place(microscope(), 0.13, -0.115, -0.15);
  place(ironStand(), 0.12, 0.005);
  place(helpingHands(), 0.275, -0.1, 0.1);
  place(solderSpool(), 0.24, -0.012);
  place(mosfetBoard(), 0.395, -0.075, 0.25);
  place(battery(), 0.4, -0.145, 0.15);

  // GPS module: silver can on a dark board
  const gps = new THREE.Group();
  gps.add(box([0.018, 0.002, 0.018], BLACK, [0, 0.001, 0]));
  gps.add(box([0.014, 0.004, 0.014], std('#D9C9A3'), [0, 0.004, 0]));
  place(gps, 0.355, -0.025, 0.5);
  // coin vibration motor, wired to the MOSFET board
  bench.add(disc(0.005, 0.0027, STEEL, [0.425, MAT_TOP + 0.0014, -0.04]));
  bench.add(wire([[0.422, 0.005, -0.043], [0.415, 0.006, -0.048], [0.405, 0.01, -0.052]], '#C62828', 0.0007));
  // jumper wires trailing from the compass board
  bench.add(wire([[0.33, 0.058, -0.11], [0.35, 0.03, -0.13], [0.35, 0.006, -0.1], [0.37, 0.006, -0.05]], '#F2B705'));
  bench.add(wire([[0.33, 0.058, -0.1], [0.355, 0.035, -0.09], [0.345, 0.006, -0.07], [0.375, 0.008, -0.075]], '#F2711C'));
  bench.add(wire([[0.33, 0.058, -0.095], [0.35, 0.04, -0.07], [0.335, 0.006, -0.05], [0.35, 0.006, -0.035]], '#7E3FBF'));

  bench.position.copy(cubbyFloorPoint(...CUBBY, 0));
  bench.position.x = 0;
  scene.add(bench);
  return bench;
}
