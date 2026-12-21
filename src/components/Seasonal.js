import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';

// Seasonal decorations that come and go on their own by the visitor's local
// date (decor only, nothing clickable of its own):
//   Christmas     Dec 20 - Dec 31   a Santa hat on the humanoid, and twinkling
//                                   string lights across the window and along the walls
//   New Year      Jan 1 - Jan 2     a party hat, two confetti poppers and confetti
//   Birthday      Jan 27            HAPPY BIRTHDAY balloon letters strung across
//                                   the porthole window, a pink homemade cake with
//                                   flickering candles on the chair, and presents
//   Thanksgiving  the week around the 4th Thursday of November (Mon - Sun):
//                                   a roast turkey hat and fall leaves on the floor
// Add ?season=christmas|newyear|birthday|thanksgiving to the URL to preview one
// (?season=none turns them off).

const SEASONS = ['christmas', 'newyear', 'birthday', 'thanksgiving'];

function thanksgiving(year) {
  const first = new Date(year, 10, 1).getDay(); // November 1st's weekday
  return 1 + ((4 - first + 7) % 7) + 21; // the 4th Thursday's day of the month
}

export function currentSeason(now = new Date()) {
  const forced = new URLSearchParams(window.location.search).get('season');
  if (forced) return SEASONS.includes(forced) ? forced : null;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m === 12 && d >= 20) return 'christmas';
  if (m === 1 && d <= 2) return 'newyear';
  if (m === 1 && d === 27) return 'birthday';
  if (m === 11) {
    const t = thanksgiving(now.getFullYear());
    if (d >= t - 3 && d <= t + 3) return 'thanksgiving';
  }
  return null;
}

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

// Where a hat goes on the humanoid's head: the top of the head (along the
// spine, away from the trunk) and the head's radius around that axis.
function headFrame(robot) {
  const head = robot.getObjectByName('ALD_Head_ps1');
  const trunk = robot.getObjectByName('ALD_Trunk_ps1');
  if (!head || !trunk) return null;
  robot.updateMatrixWorld(true);
  const points = [];
  head.traverse((mesh) => {
    const position = mesh.isMesh && mesh.geometry.attributes.position;
    if (!position) return;
    for (let k = 0; k < position.count; k += 3) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, k).applyMatrix4(mesh.matrixWorld));
    }
  });
  const center = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  const trunkCenter = new THREE.Box3().setFromObject(trunk).getCenter(new THREE.Vector3());
  const up = center.clone().sub(trunkCenter).normalize();
  let top = 0;
  let radius = 0;
  points.forEach((p) => {
    const v = p.clone().sub(center);
    const along = v.dot(up);
    top = Math.max(top, along);
    radius = Math.max(radius, v.addScaledVector(up, -along).length());
  });
  // the robot lies on its back: lean the hat a little up off the rug, toward
  // the ceiling, so it sits on the crown rather than poking along the floor
  const hatUp = up.clone().add(new THREE.Vector3(0, 0.45, 0)).normalize();
  return { center, up: hatUp, top, radius };
}

// A group placed on the crown, its +y along the head's up axis.
function onHead(frame, sink = 0.3) {
  const group = new THREE.Group();
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), frame.up);
  group.position.copy(frame.center).addScaledVector(frame.up, frame.top - frame.radius * sink);
  return group;
}

function santaHat(frame) {
  const r = frame.radius * 0.95;
  const hat = onHead(frame);
  const red = std('#C8102E', { roughness: 0.9 });
  const white = std('#FAFAF5', { roughness: 1 });
  // a soft cone that flops over near the tip
  const h = r * 2.1;
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const droop = t * t * t * r * 0.9;
    pts.push(new THREE.Vector3(droop, t * h * (1 - 0.25 * t * t), 0));
  }
  const spine = new THREE.CatmullRomCurve3(pts);
  const cone = new THREE.TubeGeometry(spine, 24, 1, 16, false);
  // taper the tube from the brim's radius to a point
  const pos = cone.attributes.position;
  const ring = 17;
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / ring) / 24;
    const c = spine.getPointAt(seg);
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).sub(c).multiplyScalar(r * (1 - seg * 0.92));
    pos.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z);
  }
  cone.computeVertexNormals();
  hat.add(new THREE.Mesh(cone, red));
  const brim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.22, 12, 32), white);
  brim.rotation.x = Math.PI / 2;
  hat.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.24, 16, 12), white);
  pom.position.copy(spine.getPointAt(1));
  hat.add(pom);
  return hat;
}

function stripedTexture(colors) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const n = 8;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect((i * 256) / n, 0, 256 / n + 1, 256);
  }
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc((i * 97) % 256, (i * 53) % 256, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function partyHat(frame) {
  const r = frame.radius * 0.75;
  const hat = onHead(frame, 0.15);
  const h = r * 2.6;
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(r, h, 32, 1, true),
    new THREE.MeshStandardMaterial({ map: stripedTexture(['#7B2FF7', '#FFC83D', '#FF4F9A', '#2EC4F1']), roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }),
  );
  cone.position.y = h / 2;
  hat.add(cone);
  // a tinsel pompom on top
  const tinsel = std('#FFD54A', { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 14; i++) {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.03, r * 0.03, r * 0.6, 4), tinsel);
    strand.position.y = h + r * 0.15;
    strand.rotation.set(Math.sin(i * 2.4) * 1.2, i, Math.cos(i * 1.7) * 1.2);
    hat.add(strand);
  }
  return hat;
}

function turkeyHat(frame) {
  const r = frame.radius;
  const hat = onHead(frame, 0.05);
  const roast = std('#A0521B', { roughness: 0.45, metalness: 0.05 });
  const crisp = std('#7A3A10', { roughness: 0.5 });
  const bone = std('#F3EBDD', { roughness: 0.8 });
  // the bird: a plump body, breast up
  const body = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), roast);
  body.scale.set(1.25, 0.8, 1.0);
  body.position.y = r * 0.55;
  hat.add(body);
  // a crispy ridge down the breastbone
  const ridge = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.12, r * 1.4, 4, 8), crisp);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = r * 1.15;
  hat.add(ridge);
  // two drumsticks up in the air, with paper frills on the bones
  [-1, 1].forEach((side) => {
    const leg = new THREE.Group();
    const meat = new THREE.Mesh(new THREE.SphereGeometry(r * 0.38, 16, 12), roast);
    meat.scale.set(1, 1.5, 1);
    leg.add(meat);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.1, r * 0.7, 8), bone);
    shank.position.y = r * 0.8;
    leg.add(shank);
    const frill = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.14, r * 0.1, r * 0.22, 12, 1, true), std('#FFFFFF', { side: THREE.DoubleSide }));
    frill.position.y = r * 1.15;
    leg.add(frill);
    leg.position.set(r * 0.95, r * 0.8, side * r * 0.45);
    leg.rotation.set(side * 0.35, 0, -0.7);
    hat.add(leg);
  });
  return hat;
}

const CONFETTI = ['#FF4F9A', '#FFC83D', '#2EC4F1', '#7B2FF7', '#4ADE80', '#FF7A3D'];

function popper(color) {
  const group = new THREE.Group();
  const tube = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.13, 20, 1, true),
    new THREE.MeshStandardMaterial({ map: stripedTexture([color, '#FFFFFF']), metalness: 0.35, roughness: 0.4, side: THREE.DoubleSide }),
  );
  tube.rotation.z = Math.PI; // the wide mouth forward (+y), the pull string at the point
  group.add(tube);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.05, 4), std('#FFFFFF'));
  string.position.y = -0.088;
  group.add(string);
  return group;
}

function newYearConfetti(scene, frame) {
  const group = new THREE.Group();
  group.name = 'seasonal_confetti';
  // two poppers on the rug, one either side of the humanoid's head, already popped
  const side = new THREE.Vector3().crossVectors(frame.up, new THREE.Vector3(0, 1, 0)).normalize();
  const floorY = 0.1524 + 0.016; // the rug's top
  [[1, '#FF4F9A'], [-1, '#2EC4F1']].forEach(([s, color], k) => {
    const p = popper(color);
    const at = frame.center.clone().addScaledVector(side, s * frame.radius * 2.6).addScaledVector(frame.up, frame.radius * 0.6);
    p.position.set(at.x, floorY + 0.028, at.z);
    // lying on its side, mouth pointing out and up
    const aim = side.clone().multiplyScalar(s).add(new THREE.Vector3(0, 0.35, 0)).normalize();
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
    p.rotateY(k);
    group.add(p);
  });
  // confetti: tiny paper squares and curls scattered around the humanoid,
  // a few still mid-air above the poppers
  const rng = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const paper = new THREE.PlaneGeometry(0.012, 0.008);
  const mats = CONFETTI.map((c) => std(c, { side: THREE.DoubleSide, roughness: 0.6 }));
  for (let i = 0; i < 180; i++) {
    const piece = new THREE.Mesh(paper, mats[i % mats.length]);
    const air = i < 40;
    const a = rng() * Math.PI * 2;
    const dist = 0.05 + Math.sqrt(rng()) * (air ? 0.25 : 0.55);
    piece.position.set(
      frame.center.x + Math.cos(a) * dist,
      air ? floorY + 0.12 + rng() * 0.35 : floorY + 0.002 + rng() * 0.004,
      frame.center.z + Math.sin(a) * dist,
    );
    if (air) piece.rotation.set(rng() * 6, rng() * 6, rng() * 6);
    else piece.rotation.set(-Math.PI / 2 + (rng() - 0.5) * 0.4, 0, rng() * 6);
    group.add(piece);
  }
  scene.add(group);
  return group;
}

// HAPPY BIRTHDAY in puffy foil balloon letters, clipped to a long string that
// sags across the porthole window on the back wall.
function birthdayBanner(scene) {
  const group = new THREE.Group();
  group.name = 'seasonal_birthday';
  const Z = 0.11; // in front of the window's rim
  const ends = [new THREE.Vector3(0.7, 2.06, Z), new THREE.Vector3(2.2, 2.06, Z)];
  const SAG = 0.2;
  const along = (t) => new THREE.Vector3(
    THREE.MathUtils.lerp(ends[0].x, ends[1].x, t),
    ends[0].y - SAG * 4 * t * (1 - t),
    Z,
  );
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => along(i / 20)));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.0018, 6, false), std('#F5F0E6')));
  ends.forEach((e) => {
    const tack = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), std('#C9A227', { metalness: 0.6, roughness: 0.4 }));
    tack.position.copy(e);
    group.add(tack);
  });

  const font = new FontLoader().parse(helvetikerBold);
  const foil = ['#F7B500', '#FF5FA2', '#38B6FF', '#B57BFF'].map((c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.22, envMapIntensity: 1.4 }));
  const text = 'HAPPY BIRTHDAY';
  const SIZE = 0.085;
  const slots = text.length;
  let k = 0;
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const geo = new TextGeometry(ch, {
      font, size: SIZE, height: 0.008, curveSegments: 12, // three r160 calls the extrusion depth "height"
      bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.009, bevelSegments: 8, // puffed up like foil balloons
    });
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.max.y, -(bb.min.z + bb.max.z) / 2);
    const letter = new THREE.Mesh(geo, foil[k++ % foil.length]);
    const t = 0.06 + (0.88 * (i + 0.5)) / slots;
    const at = along(t);
    letter.position.set(at.x, at.y - 0.006, Z + 0.004);
    // each one swings a little on its clip
    letter.rotation.set(0, Math.sin(i * 1.9) * 0.18, Math.sin(i * 2.7) * 0.12);
    group.add(letter);
  });
  scene.add(group);
  return group;
}

// ---- shared bits -----------------------------------------------------------

const FLOOR_Y = 0.1524;
const RUG_TOP = 0.162;
const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// A soft round glow, for light halos.
let glowTexture;
function glow() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}
const halo = (color, size, opacity = 0.6) => {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glow(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  sprite.scale.setScalar(size);
  return sprite;
};

// ---- Christmas: string lights ----------------------------------------------

const BULB_COLORS = ['#FF3B3B', '#FFC83D', '#3BD16F', '#3B9BFF', '#FF7AD9'];

// Scalloped runs of lights: each run is a list of hook points; the wire sags
// between neighboring hooks. `along` maps (a, b, t) to a point on the wall.
function lightRun(group, hooks, sag, spacing, twinkle, rng) {
  const pts = [];
  for (let h = 0; h < hooks.length - 1; h++) {
    const a = hooks[h];
    const b = hooks[h + 1];
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      pts.push(a.clone().lerp(b, t).add(new THREE.Vector3(0, -sag * 4 * t * (1 - t), 0)));
    }
  }
  pts.push(hooks[hooks.length - 1].clone());
  const curve = new THREE.CatmullRomCurve3(pts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 3, 0.0016, 5, false), std('#1E3A22')));
  const n = Math.max(2, Math.round(curve.getLength() / spacing));
  for (let i = 0; i <= n; i++) {
    const at = curve.getPointAt(i / n);
    const k = Math.floor(rng() * BULB_COLORS.length);
    const phase = Math.floor(rng() * 2);
    const { mat, spriteMat } = twinkle[k][phase];
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), mat);
    bulb.scale.set(1, 1.45, 1);
    bulb.position.copy(at).add(new THREE.Vector3(0, -0.012, 0));
    group.add(bulb);
    const h = new THREE.Sprite(spriteMat);
    h.scale.setScalar(0.07);
    h.position.copy(bulb.position);
    group.add(h);
  }
}

function christmasLights(scene) {
  const group = new THREE.Group();
  group.name = 'seasonal_christmas_lights';
  const rng = seeded(11);
  // one material per color and twinkle phase, so the whole string twinkles
  // with a handful of updates a frame
  const twinkle = BULB_COLORS.map((c) => [0, 1].map(() => ({
    mat: new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: 0.3 }),
    spriteMat: new THREE.SpriteMaterial({ map: glow(), color: c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  })));
  const hooks = (from, to, count, place) => Array.from({ length: count + 1 }, (_, i) => place(THREE.MathUtils.lerp(from, to, i / count)));
  // across the porthole window, in three swags
  lightRun(group, hooks(0.72, 2.0, 3, (x) => new THREE.Vector3(x, 2.05, 0.11)), 0.13, 0.055, twinkle, rng);
  // along the top of the back wall, under the copper pipe
  lightRun(group, hooks(0.04, 1.85, 6, (x) => new THREE.Vector3(x, 2.25, 0.03)), 0.06, 0.06, twinkle, rng);
  // and along the top of the left wall
  lightRun(group, hooks(0.04, 2.85, 9, (z) => new THREE.Vector3(0.03, 2.25, z)), 0.06, 0.06, twinkle, rng);
  const wire = group.children[0];
  wire.onBeforeRender = () => {
    const t = performance.now() / 1000;
    twinkle.forEach((phases, k) => phases.forEach(({ mat, spriteMat }, ph) => {
      const w = 0.5 + 0.5 * Math.sin(t * 1.6 + k * 1.3 + ph * Math.PI);
      mat.emissiveIntensity = 0.7 + 1.3 * w;
      spriteMat.opacity = 0.2 + 0.45 * w;
    }));
  };
  scene.add(group);
}

// ---- Thanksgiving: fall leaves -----------------------------------------------

function leafShape(kind) {
  const s = new THREE.Shape();
  if (kind === 0) {
    // maple: five pointed lobes
    const lobes = [[0, 1], [0.55, 0.62], [0.95, 0.25], [0.5, 0.05], [0.22, -0.35], [0, -0.2]];
    s.moveTo(0, -0.2);
    for (let i = lobes.length - 1; i >= 0; i--) s.lineTo(-lobes[i][0], lobes[i][1]);
    lobes.forEach(([x, y]) => s.lineTo(x, y));
  } else {
    // oak-ish oval with a point
    s.moveTo(0, -0.6);
    s.bezierCurveTo(0.55, -0.4, 0.5, 0.5, 0, 0.9);
    s.bezierCurveTo(-0.5, 0.5, -0.55, -0.4, 0, -0.6);
  }
  return s;
}

function fallLeaves(scene) {
  const group = new THREE.Group();
  group.name = 'seasonal_fall_leaves';
  const rng = seeded(23);
  const shapes = [0, 1].map((k) => new THREE.ShapeGeometry(leafShape(k), 6));
  const mats = ['#C2410C', '#E9851C', '#F2B33D', '#A3241B', '#8B5A2B', '#D9622B']
    .map((c) => std(c, { side: THREE.DoubleSide, roughness: 0.85 }));
  for (let i = 0; i < 170; i++) {
    const leaf = new THREE.Mesh(shapes[i % 2], mats[Math.floor(rng() * mats.length)]);
    leaf.scale.setScalar(0.022 + rng() * 0.018);
    // drifted around the room, thicker toward the walls and corners
    const edge = rng() < 0.55;
    let x = 0.05 + rng() * 2.82;
    let z = 0.05 + rng() * 2.82;
    if (edge) {
      if (rng() < 0.5) x = 0.05 + rng() * 0.45; else z = 0.05 + rng() * 0.45;
    }
    const onRug = x > 0.45 && x < 2.65 && z > 0.45 && z < 2.65;
    leaf.position.set(x, (onRug ? RUG_TOP : FLOOR_Y) + 0.002 + rng() * 0.003, z);
    leaf.rotation.set(-Math.PI / 2 + (rng() - 0.5) * 0.35, (rng() - 0.5) * 0.35, rng() * Math.PI * 2);
    group.add(leaf);
  }
  scene.add(group);
}

// ---- Birthday: presents and a cake ------------------------------------------

function present(w, h, d, box, ribbon) {
  const group = new THREE.Group();
  const boxMat = std(box, { roughness: 0.55 });
  const ribMat = std(ribbon, { roughness: 0.35, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  body.position.y = h / 2;
  group.add(body);
  const r = Math.min(w, d) * 0.14;
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.002, h + 0.002, r), ribMat);
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(r, h + 0.002, d + 0.002), ribMat);
  band1.position.y = band2.position.y = h / 2;
  group.add(band1, band2);
  [-1, 1].forEach((s) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(r * 1.4, r * 0.35, 8, 20), ribMat);
    loop.scale.set(1, 0.75, 1);
    loop.position.set(s * r * 1.2, h + r * 0.9, 0);
    loop.rotation.set(0, 0, s * 0.5);
    group.add(loop);
  });
  return group;
}

function hagridIcing() {
  // the top of the cake: pink frosting with wobbly green piped writing, the
  // kind a half-giant might do with a teapot spout
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F4A6C1';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#6FBF4A';
  ctx.strokeStyle = '#4E9A33';
  ctx.lineWidth = 3;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [['Happee', 165, -0.12], ['Birthdae', 260, 0.06], ['Yulei', 360, -0.05]].forEach(([word, y, rot]) => {
    ctx.save();
    ctx.translate(256, y);
    ctx.rotate(rot);
    ctx.font = 'italic bold 86px "Comic Sans MS", "Marker Felt", cursive';
    ctx.fillText(word, 0, 0);
    ctx.strokeText(word, 0, 0);
    ctx.restore();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function birthdayCake() {
  const group = new THREE.Group();
  const R = 0.11;
  const H = 0.075;
  const frosting = std('#F4A6C1', { roughness: 0.6 });
  // a slightly lopsided homemade cake
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.97, R, H, 40, 3), frosting);
  const pos = body.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i));
    const bump = 1 + 0.035 * Math.sin(a * 5) + 0.02 * Math.sin(a * 11 + 1);
    pos.setX(i, pos.getX(i) * bump);
    pos.setZ(i, pos.getZ(i) * bump);
    if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) + 0.004 * Math.sin(a * 3));
  }
  body.geometry.computeVertexNormals();
  body.position.y = H / 2 + 0.004;
  group.add(body);
  const top = new THREE.Mesh(new THREE.CircleGeometry(R * 0.95, 40), std('#FFFFFF', { map: hagridIcing(), roughness: 0.6 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = H + 0.0065;
  group.add(top);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.3, R * 1.2, 0.004, 40), std('#F7F4EE', { roughness: 0.3 }));
  plate.position.y = 0.002;
  group.add(plate);

  // candles round the edge, flames flickering like real ones
  const flames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: '#FFD27A' });
  const coreMat = new THREE.MeshBasicMaterial({ color: '#FFF6DA' });
  const candleCols = ['#5BC0EB', '#FDE74C', '#9BC53D', '#FA7921', '#C3423F', '#B57BFF'];
  candleCols.forEach((c, i) => {
    const a = (i / candleCols.length) * Math.PI * 2 + 0.3;
    const candle = new THREE.Group();
    candle.position.set(Math.cos(a) * R * 0.72, H + 0.006, Math.sin(a) * R * 0.72);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.04, 10), std(c, { roughness: 0.4 }));
    stick.position.y = 0.02;
    candle.add(stick);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.005, 4), std('#222222'));
    wick.position.y = 0.0425;
    candle.add(wick);
    const flame = new THREE.Group();
    flame.position.y = 0.046;
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 12, 10), flameMat);
    outer.scale.set(1, 2.2, 1);
    outer.position.y = 0.006;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 10, 8), coreMat);
    core.scale.set(1, 1.8, 1);
    core.position.y = 0.004;
    const h = halo('#FFB347', 0.024, 0.5);
    h.position.y = 0.007;
    flame.add(outer, core, h);
    candle.add(flame);
    flames.push({ flame, halo: h, seed: i * 7.31 });
    group.add(candle);
  });
  const light = new THREE.PointLight('#FFB566', 0.05, 0.6, 2);
  light.position.y = H + 0.08;
  group.add(light);
  // flicker: each flame stretches, leans and dims on its own wobbly rhythm
  body.onBeforeRender = () => {
    const t = performance.now() / 1000;
    let sum = 0;
    flames.forEach(({ flame, halo: h, seed }) => {
      const n = 0.5 * Math.sin(t * 9.1 + seed) + 0.3 * Math.sin(t * 15.7 + seed * 2.3) + 0.2 * Math.sin(t * 23.3 + seed * 0.7);
      flame.scale.set(1 - 0.12 * n, 1 + 0.28 * n, 1 - 0.12 * n);
      flame.rotation.z = 0.12 * Math.sin(t * 3.3 + seed);
      flame.rotation.x = 0.1 * Math.sin(t * 2.7 + seed * 1.7);
      h.material.opacity = 0.4 + 0.2 * n;
      sum += n;
    });
    light.intensity = 0.05 + 0.015 * (sum / flames.length);
  };
  return group;
}

// The seat of the white chair in front of the window, found by dropping a ray
// onto it, so the cake sits on the cushion.
function chairSeat(chair) {
  if (!chair) return null;
  chair.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(chair);
  const c = box.getCenter(new THREE.Vector3());
  const ray = new THREE.Raycaster(new THREE.Vector3(c.x, box.max.y + 0.5, c.z + (box.max.z - box.min.z) * 0.12), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(chair, true).filter((h) => h.point.y < box.min.y + (box.max.y - box.min.y) * 0.75);
  return hits.length ? hits[0].point : null;
}

function birthdayParty(scene, room) {
  birthdayBanner(scene);
  const group = new THREE.Group();
  group.name = 'seasonal_birthday_party';
  const seat = chairSeat(room.getObjectByName('Chair1'));
  const cake = birthdayCake();
  if (seat) cake.position.copy(seat);
  else cake.position.set(1.5, RUG_TOP, 1.2);
  cake.rotation.y = -0.35;
  group.add(cake);
  // presents piled on the rug in front of the chair
  [
    [0.11, 0.09, 0.11, '#3B82F6', '#FDE047', [1.28, 1.06], 0.4],
    [0.08, 0.07, 0.08, '#EC4899', '#FFFFFF', [1.4, 1.12], -0.3],
    [0.14, 0.06, 0.1, '#22C55E', '#EF4444', [1.6, 1.04], 0.15],
    [0.07, 0.11, 0.07, '#A855F7', '#FDE047', [1.75, 1.14], 0.7],
    [0.06, 0.05, 0.06, '#F59E0B', '#3B82F6', [1.52, 1.2], -0.6],
  ].forEach(([w, h, d, box, ribbon, [x, z], rot]) => {
    const gift = present(w, h, d, box, ribbon);
    gift.position.set(x, RUG_TOP, z);
    gift.rotation.y = rot;
    group.add(gift);
  });
  scene.add(group);
}

// Adds whatever's in season. The humanoid has to be posed first (its head is
// where the hats go). Returns the hat, if any, so it can join the humanoid's
// hotspot.
export default function addSeasonalDecor(scene, room) {
  const season = currentSeason();
  if (!season) return null;
  if (season === 'birthday') {
    birthdayParty(scene, room);
    return null;
  }
  if (season === 'christmas') christmasLights(scene);
  if (season === 'thanksgiving') fallLeaves(scene);
  const robot = room.getObjectByName('ix_yuleibot');
  const frame = robot && headFrame(robot);
  if (!frame) return null;
  const hat = { christmas: santaHat, newyear: partyHat, thanksgiving: turkeyHat }[season](frame);
  hat.name = `seasonal_${season}_hat`;
  scene.add(hat);
  if (season === 'newyear') newYearConfetti(scene, frame);
  return hat;
}
