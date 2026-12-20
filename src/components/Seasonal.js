import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';

// Seasonal decorations that come and go on their own by the visitor's local
// date (decor only, nothing clickable of its own):
//   Christmas     Dec 20 - Dec 31   a Santa hat on the humanoid
//   New Year      Jan 1 - Jan 2     a party hat, two confetti poppers and confetti
//   Birthday      Jan 27            HAPPY BIRTHDAY balloon letters strung across
//                                   the porthole window on the back wall
//   Thanksgiving  the week around the 4th Thursday of November (Mon - Sun):
//                                   a roast turkey hat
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

// Adds whatever's in season. The humanoid has to be posed first (its head is
// where the hats go). Returns the hat, if any, so it can join the humanoid's
// hotspot.
export default function addSeasonalDecor(scene, robot) {
  const season = currentSeason();
  if (!season) return null;
  if (season === 'birthday') {
    birthdayBanner(scene);
    return null;
  }
  const frame = robot && headFrame(robot);
  if (!frame) return null;
  const hat = { christmas: santaHat, newyear: partyHat, thanksgiving: turkeyHat }[season](frame);
  hat.name = `seasonal_${season}_hat`;
  scene.add(hat);
  if (season === 'newyear') newYearConfetti(scene, frame);
  return hat;
}
