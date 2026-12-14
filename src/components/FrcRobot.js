import * as THREE from 'three';
import makePlacard from './Placard';

// 25% scale model of an FRC Team 3322 robot for the top of the project shelf:
// red bumpers with the team number, an aluminum drivetrain with a belly pan
// full of electronics, a two-stage elevator, and an intake with orange and
// blue compliant wheels. A small placard in front says it's a 1:4 scale
// model. Built in code; local +x is the front, origin at the bottom.
const POSITION = [0.18, 0.955, 2.17]; // top of the shelf: room x, y, z
const YAW = -0.45;
const S = 0.25; // model scale: dimensions below are full-size meters
// Shown a bit larger than true 25% so it holds its own next to Rombah; the
// rest of the room's props are also slightly oversized.
const DISPLAY_SCALE = 1.3;

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function fabric(ctx, w, h) {
  ctx.fillStyle = '#C8202B';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h);
}

const bumperPlain = () => canvasTexture(256, 64, fabric);
const bumperNumber = () => canvasTexture(1024, 160, (ctx, w, h) => {
  fabric(ctx, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 120px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('3322', w / 2, h / 2 + 6);
});

function box(size, material, pos) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map((v) => v * S)), material);
  mesh.position.set(...pos.map((v) => v * S));
  return mesh;
}

function cylinder(r, len, material, pos, axis = 'z', segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, len * S, segments), material);
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  mesh.position.set(...pos.map((v) => v * S));
  return mesh;
}

export default function addFrcRobot(scene) {
  const robot = new THREE.Group();
  robot.name = 'frc_robot_model';
  robot.position.set(...POSITION);
  robot.rotation.y = YAW;
  robot.scale.setScalar(DISPLAY_SCALE);

  const aluminum = new THREE.MeshStandardMaterial({ color: '#C3C7CC', metalness: 0.7, roughness: 0.35 });
  const darkAl = new THREE.MeshStandardMaterial({ color: '#8E949B', metalness: 0.6, roughness: 0.4 });
  const black = new THREE.MeshStandardMaterial({ color: '#18181A', roughness: 0.6 });
  const orange = new THREE.MeshStandardMaterial({ color: '#F07A1A', roughness: 0.5 });
  const blue = new THREE.MeshStandardMaterial({ color: '#2B5BD7', roughness: 0.5 });
  const polycarb = new THREE.MeshStandardMaterial({
    color: '#DDE6EE', roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false,
  });
  const led = new THREE.MeshStandardMaterial({ color: '#2B6BFF', emissive: '#2B6BFF', emissiveIntensity: 1.4 });
  const plain = new THREE.MeshStandardMaterial({ map: bumperPlain(), roughness: 0.85 });
  const numbered = new THREE.MeshStandardMaterial({ map: bumperNumber(), roughness: 0.85 });

  const F = 0.71; // frame perimeter side
  const B = 0.09; // bumper thickness
  const bumperH = 0.13;
  const bumperY = 0.03 + bumperH / 2;

  // drivetrain wheels peeking under the frame
  [-0.25, 0, 0.25].forEach((x) => [-1, 1].forEach((s) => {
    robot.add(cylinder(0.076, 0.04, black, [x, 0.076, s * 0.28], 'z', 20));
  }));
  // frame rails and belly pan
  [-1, 1].forEach((s) => {
    robot.add(box([F, 0.05, 0.025], aluminum, [0, 0.1, s * (F / 2 - 0.0125)]));
    robot.add(box([0.025, 0.05, F], aluminum, [s * (F / 2 - 0.0125), 0.1, 0]));
  });
  robot.add(box([F - 0.05, 0.006, F - 0.05], darkAl, [0, 0.08, 0]));

  // bumpers: team number on the sides and front
  const bumper = (len, alongX, pos, outward) => {
    const mats = Array(6).fill(plain);
    mats[outward] = numbered;
    const size = alongX ? [len, bumperH, B] : [B, bumperH, len];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map((v) => v * S)), mats);
    mesh.position.set(...pos.map((v) => v * S));
    robot.add(mesh);
  };
  // BoxGeometry material order: +x, -x, +y, -y, +z, -z
  bumper(F + 2 * B, true, [0, bumperY, F / 2 + B / 2], 4);
  bumper(F + 2 * B, true, [0, bumperY, -F / 2 - B / 2], 5);
  bumper(F, false, [F / 2 + B / 2, bumperY, 0], 0);
  bumper(F, false, [-F / 2 - B / 2, bumperY, 0], 1);

  // electronics on the belly pan: battery, roboRIO, power distribution, motors
  robot.add(box([0.18, 0.17, 0.08], new THREE.MeshStandardMaterial({ color: '#202020', roughness: 0.5 }), [-0.2, 0.17, 0.18]));
  robot.add(box([0.17, 0.03, 0.15], new THREE.MeshStandardMaterial({ color: '#D9DADC', roughness: 0.4 }), [-0.05, 0.1, -0.18]));
  robot.add(box([0.2, 0.05, 0.1], black, [0.12, 0.11, -0.2]));
  [[-0.25, 1], [-0.25, -1], [0.25, 1], [0.25, -1]].forEach(([x, s]) => {
    robot.add(cylinder(0.03, 0.1, darkAl, [x, 0.13, s * 0.2], 'z'));
  });
  // a few wires
  const wire = (pts, color) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x * S, y * S, z * S)));
    robot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.006 * S, 5),
      new THREE.MeshStandardMaterial({ color, roughness: 0.6 })));
  };
  wire([[-0.2, 0.26, 0.18], [-0.1, 0.3, 0.05], [0.12, 0.14, -0.2]], '#D3262C');
  wire([[-0.18, 0.26, 0.16], [-0.08, 0.28, 0.0], [0.1, 0.14, -0.18]], '#111111');
  wire([[-0.05, 0.12, -0.18], [0.05, 0.22, 0.0], [0.25, 0.14, 0.2]], '#F3C623');
  wire([[-0.05, 0.12, -0.16], [-0.15, 0.25, -0.05], [-0.25, 0.14, -0.2]], '#3AA655');

  // two-stage elevator: outer and inner uprights with cross braces
  const H = 1.1;
  [-1, 1].forEach((s) => {
    robot.add(box([0.05, H, 0.025], aluminum, [-0.05, 0.1 + H / 2, s * 0.2]));
    robot.add(box([0.04, H * 0.8, 0.02], darkAl, [-0.02, 0.35 + H * 0.4, s * 0.175]));
  });
  robot.add(box([0.05, 0.05, 0.4], aluminum, [-0.05, 0.1 + H, 0]));
  robot.add(box([0.04, 0.04, 0.35], darkAl, [-0.02, 0.35 + H * 0.8, 0]));
  // diagonal braces back to the frame
  [-1, 1].forEach((s) => {
    const brace = box([0.025, 0.75, 0.025], aluminum, [-0.22, 0.45, s * 0.2]);
    brace.rotation.z = 0.5;
    robot.add(brace);
  });

  // intake on the carriage: stacked compliant wheels on two shafts, out front
  const carriageY = 0.75;
  robot.add(box([0.05, 0.25, 0.32], darkAl, [0.02, carriageY, 0]));
  [[0.18, carriageY + 0.08], [0.22, carriageY - 0.08]].forEach(([x, y], row) => {
    robot.add(box([0.2, 0.025, 0.025], aluminum, [x - 0.08, y, 0.17]));
    robot.add(box([0.2, 0.025, 0.025], aluminum, [x - 0.08, y, -0.17]));
    robot.add(cylinder(0.008, 0.36, aluminum, [x, y, 0], 'z', 6));
    for (let i = -2; i <= 2; i++) {
      robot.add(cylinder(0.05, 0.045, (i + row) % 2 ? orange : blue, [x, y, i * 0.065], 'z', 14));
    }
  });
  // polycarbonate guard and a blue LED strip
  robot.add(box([0.005, 0.45, 0.36], polycarb, [0.08, 0.45, 0]));
  robot.add(box([0.6, 0.015, 0.01], led, [0, 0.2, F / 2 + 0.002]));
  robot.add(box([0.6, 0.015, 0.01], led, [0, 0.2, -F / 2 - 0.002]));

  // placard in front: FRC TEAM 3322, 1:4 scale model (25%)
  const placard = makePlacard(['FRC TEAM 3322', '1:4 scale model (25%)']);
  placard.position.set(0.155, 0, 0);
  robot.add(placard);

  scene.add(robot);
  return robot;
}
