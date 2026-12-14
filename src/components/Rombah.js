import * as THREE from 'three';
import makePlacard from './Placard';

// Mockup of Rombah, the first robot (a knockoff Roomba): a VEX steel chassis
// patched with duct tape, wheels with hot-glue treads, a decapitated broom
// head skewered on a VEX square shaft, and a barbecue-stick bumper frame with
// red bumper switches. Sits on top of the shelf.
// Built in code at roughly real size (meters); local +x is the front.
const POSITION = [0.27, 0.955, 1.6]; // top of the shelf: room x, y, z (front pokes past the edge)
const PLACARD_AT = [0.35, 1.9]; // room x, z of its placard, on the shelf's front edge
const PLACARD_YAW = -0.4;
const YAW = -0.45; // angled toward the shelf close-up camera so the broom shows
const SCALE = 1.25; // a bit bigger than life so it reads from the room view

// deterministic randomness so the robot looks the same on every load
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function texture(w, h, draw, repeat = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  return tex;
}

// VEX steel: a grid of square holes
const vexTexture = (repeat) => texture(64, 64, (ctx, w, h) => {
  ctx.fillStyle = '#B9BDC2';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4A4D52';
  ctx.fillRect(w / 2 - 9, h / 2 - 9, 18, 18);
}, repeat);

// duct tape: overlapping silver strips with darker edges and a fabric weave
const tapeTexture = (repeat) => texture(256, 256, (ctx, w, h) => {
  const rand = rng(7);
  ctx.fillStyle = '#A7ABAF';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 48) {
    const shade = 150 + Math.floor(rand() * 30);
    ctx.fillStyle = `rgb(${shade},${shade + 3},${shade + 6})`;
    ctx.fillRect(0, y, w, 46);
    ctx.fillStyle = 'rgba(60,60,65,0.45)';
    ctx.fillRect(0, y + 44, w, 3);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  for (let x = 0; x < w; x += 4) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  // a few wrinkles
  ctx.strokeStyle = 'rgba(70,70,75,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const x = rand() * w;
    const y = rand() * h;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 * (rand() - 0.5), y + 40 * rand());
    ctx.stroke();
  }
}, repeat);

function box(size, material, pos, rot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}

function cylinderBetween(a, b, radius, material, segments = 8) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), segments), material);
  mesh.position.copy(start).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export default function addRombah(scene) {
  const robot = new THREE.Group();
  robot.name = 'ix_rombah';
  robot.position.set(...POSITION);
  robot.rotation.y = YAW;
  robot.scale.setScalar(SCALE);

  const steel = (repeat) => new THREE.MeshStandardMaterial({
    map: vexTexture(repeat), color: '#FFFFFF', metalness: 0.55, roughness: 0.45,
  });
  const tape = (repeat) => new THREE.MeshStandardMaterial({
    map: tapeTexture(repeat), metalness: 0.35, roughness: 0.5,
  });
  const glue = new THREE.MeshStandardMaterial({
    color: '#ECEAE0', roughness: 0.25, metalness: 0, transparent: true, opacity: 0.82,
  });
  const wood = new THREE.MeshStandardMaterial({ color: '#D8B57C', roughness: 0.8 });
  const black = new THREE.MeshStandardMaterial({ color: '#1C1C1E', roughness: 0.6 });
  const red = new THREE.MeshStandardMaterial({ color: '#D3262C', roughness: 0.45 });
  const green = new THREE.MeshStandardMaterial({ color: '#9BE22D', roughness: 0.4 });
  const shaftSteel = new THREE.MeshStandardMaterial({ color: '#C9CCD0', metalness: 0.8, roughness: 0.3 });

  const L = 0.27; // chassis length (x)
  const W = 0.2; // chassis width between rails (z)
  const railY = 0.045;

  // side rails (C-channel) and cross rails
  [-1, 1].forEach((s) => {
    robot.add(box([L, 0.025, 0.012], steel([L / 0.0127, 2]), [0, railY, s * W / 2]));
  });
  [-L / 2 + 0.01, L / 2 - 0.01].forEach((x) => {
    robot.add(box([0.012, 0.025, W], steel([2, W / 0.0127]), [x, railY, 0]));
  });
  // perforated base plate
  robot.add(box([L - 0.02, 0.003, W - 0.01], steel([(L - 0.02) / 0.0127, (W - 0.01) / 0.0127]), [0, railY - 0.011, 0]));

  // duct-taped hopper wall rising off the back, leaning back
  robot.add(box([0.008, 0.13, W + 0.02], tape([1, 1]), [-L / 2 + 0.01, railY + 0.07, 0], [0, 0, 0.35]));
  // tape wrapped around the rails and a patch on the floor plate
  [[-0.06, 1], [0.05, -1], [0.09, 1]].forEach(([x, s]) => {
    robot.add(box([0.05, 0.029, 0.016], tape([0.4, 0.4]), [x, railY, s * W / 2]));
  });
  robot.add(box([0.1, 0.004, 0.12], tape([0.6, 0.8]), [-0.05, railY - 0.008, 0.01], [0, 0.2, 0]));

  // wheels with lumpy hot-glue treads
  const rand = rng(3322);
  [[-0.095, 1], [-0.095, -1], [0.085, 1], [0.085, -1]].forEach(([x, s]) => {
    const z = s * (W / 2 + 0.022);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 20), black);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(x, 0.034, z);
    robot.add(hub);
    const tread = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), glue);
    tread.position.set(x, 0.034, z);
    robot.add(tread);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + rand() * 0.3;
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.006 + rand() * 0.004, 8, 6), glue);
      blob.position.set(x + Math.cos(a) * 0.035, 0.034 + Math.sin(a) * 0.035, z + (rand() - 0.5) * 0.01);
      robot.add(blob);
    }
    // axle
    robot.add(cylinderBetween([x, 0.034, s * W / 2], [x, 0.034, z], 0.003, shaftSteel, 4));
  });

  // motors (black) by the back wheels, with red/black wires
  [-1, 1].forEach((s) => {
    robot.add(box([0.04, 0.03, 0.03], black, [-0.09, railY + 0.026, s * (W / 2 - 0.03)]));
  });
  robot.add(box([0.05, 0.03, 0.07], black, [-0.03, railY + 0.015, -0.05])); // microcontroller
  [[red, 0.01], [black, -0.01]].forEach(([mat, dz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, railY + 0.03, -0.05 + dz),
      new THREE.Vector3(0.03, railY + 0.06, dz),
      new THREE.Vector3(0.1, railY + 0.03, W / 2 - 0.02 + dz),
      new THREE.Vector3(0.15, railY + 0.03, W / 2 + dz * 2),
    ]);
    robot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0018, 5), mat));
  });

  // decapitated broom head on a VEX square shaft across the chassis,
  // bristles angled down to sweep
  const broom = new THREE.Group();
  broom.position.set(0.02, railY + 0.055, 0);
  broom.rotation.z = -0.55;
  broom.add(box([0.03, 0.022, W - 0.03], black, [0, 0, 0]));
  const bristle = new THREE.CylinderGeometry(0.0012, 0.0012, 0.075, 3);
  bristle.translate(0, -0.0375, 0);
  const bristles = new THREE.InstancedMesh(bristle, black, 260);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < 260; i++) {
    const bx = (rand() - 0.5) * 0.026;
    const bz = (rand() - 0.5) * (W - 0.034);
    e.set((rand() - 0.5) * 0.25, 0, (rand() - 0.5) * 0.35 + bx * 6);
    q.setFromEuler(e);
    m.compose(new THREE.Vector3(bx, -0.011, bz), q, new THREE.Vector3(1, 0.85 + rand() * 0.3, 1));
    bristles.setMatrixAt(i, m);
  }
  broom.add(bristles);
  // lime-green socket where the handle used to be, cut off short
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.05, 12), green);
  socket.position.set(0.012, 0.03, 0.02);
  socket.rotation.z = 0.5;
  broom.add(socket);
  const brace = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.005, 6, 24, Math.PI), green);
  brace.position.set(0, 0.012, 0.02);
  brace.rotation.y = Math.PI / 2;
  broom.add(brace);
  robot.add(broom);
  // the square shaft skewering it, out to bearings on both rails
  robot.add(box([0.0064, 0.0064, W + 0.02], shaftSteel, [0.02, railY + 0.055, 0], [0, 0, Math.PI / 4]));

  // barbecue-stick bumper frame out front, hot-glued together
  const fx = L / 2 + 0.04;
  const sticks = [
    [[L / 2 - 0.01, railY, -W / 2], [fx, railY - 0.005, -W / 2 - 0.015]],
    [[L / 2 - 0.01, railY, W / 2], [fx, railY - 0.005, W / 2 + 0.015]],
    [[fx, railY - 0.005, -W / 2 - 0.015], [fx, railY - 0.005, W / 2 + 0.015]],
    [[fx, railY + 0.04, -W / 2 - 0.015], [fx, railY + 0.04, W / 2 + 0.015]],
    [[fx, railY - 0.005, -W / 2 - 0.015], [fx, railY + 0.04, -W / 2 - 0.015]],
    [[fx, railY - 0.005, W / 2 + 0.015], [fx, railY + 0.04, W / 2 + 0.015]],
    [[fx, railY - 0.005, -W / 2 - 0.015], [fx, railY + 0.04, 0.02]],
    [[L / 2 - 0.01, railY + 0.03, -W / 2], [fx, railY + 0.04, -W / 2 - 0.015]],
  ];
  sticks.forEach(([a, b]) => {
    robot.add(cylinderBetween(a, b, 0.003, wood, 6));
    [a, b].forEach((p) => {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), glue);
      blob.position.set(...p);
      robot.add(blob);
    });
  });

  // red bumper switches with black levers, front corners and sides
  [[L / 2 + 0.005, W / 2 - 0.02], [L / 2 + 0.005, -W / 2 + 0.02], [0.03, W / 2 + 0.012], [0.03, -W / 2 - 0.012]]
    .forEach(([x, z]) => {
      robot.add(box([0.018, 0.016, 0.018], red, [x, railY + 0.02, z]));
      robot.add(box([0.004, 0.012, 0.004], black, [x + 0.008, railY + 0.03, z]));
    });

  // placard on the shelf beside it; part of the hotspot, unscaled, in room
  // coordinates
  scene.add(robot);
  robot.updateMatrixWorld(true);
  const placard = makePlacard(['ROMBAH', 'my first robot \u00b7 6th grade']);
  placard.position.copy(robot.worldToLocal(new THREE.Vector3(PLACARD_AT[0], POSITION[1], PLACARD_AT[1])));
  placard.rotation.y = PLACARD_YAW - YAW;
  placard.scale.setScalar(1 / SCALE);
  robot.add(placard);
  return robot;
}
