import * as THREE from 'three';

// Re-poses the humanoid (ix_yuleibot, lying on its back on the rug) with both
// hands tucked behind its head. The GLB's links are separate sibling parts
// (no skeleton), so each arm is moved like the real robot's joints:
//   shoulder  - the whole arm swings about the shoulder joint
//   elbow     - the elbow part and forearm roll about the motor's shaft, then the
//               forearm folds about the elbow hinge to point at the hand's
//               spot. The elbow part never folds: its motor sits inside the
//               upper arm and would stick out of it
//   wrist     - the hand rolls about the forearm to lie flat on the head
// Joint pivots are found where neighboring parts touch, so this follows the
// robot wherever it is placed in the room.
const ARMS = [
  {
    shoulder: 'ALD_Shoulder_Right_ps1',
    upperArm: 'ALD_Arm_Right_ps1',
    elbow: 'ALD_Elbow_Right_ps1',
    forearm: 'ALD_Fixed_Arm_Right_ps1',
    hand: 'ALD_MHand_ps1',
  },
  {
    shoulder: 'ALD_Shoulder_left_ps1',
    upperArm: 'ALD_Arm_Left_ps1',
    elbow: 'ALD_Elbow_Left_ps1',
    forearm: 'ALD_Fixed_Arm_Left_ps1',
    hand: 'ALD_MHand_ps2',
  },
];

// In the robot's own body frame (out = that arm's side, head = along the
// spine toward the head, front = out of the chest): which way the elbows
// splay, and where each hand rests behind the head.
const ELBOW_POLE = { out: 0.7, head: 0.75, front: 0.15 };
const HAND_OUT = 0.09; // m from the head's center line, to each side
const HAND_HEAD = 0.04; // m along the spine from the head's center
const HAND_HALF = 0.03; // m, how far the hand's center sits behind the head
const TWISTS = 36; // wrist roll angles tried, to lay each hand flat

export const center = (object) => new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());

export function applyWorld(object, matrix) {
  object.updateWorldMatrix(true, false);
  const local = object.parent.matrixWorld.clone().invert().multiply(matrix).multiply(object.matrixWorld);
  local.decompose(object.position, object.quaternion, object.scale);
  object.updateMatrixWorld(true);
}

// rotation by quaternion q about a room-space point
function rotateAbout(point, q) {
  return new THREE.Matrix4().makeTranslation(point.x, point.y, point.z)
    .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
    .multiply(new THREE.Matrix4().makeTranslation(-point.x, -point.y, -point.z));
}
export const spinAbout = (point, axis, angle) => rotateAbout(point, new THREE.Quaternion().setFromAxisAngle(axis, angle));
export const turnAbout = (point, from, to) => rotateAbout(point, new THREE.Quaternion().setFromUnitVectors(
  from.clone().normalize(), to.clone().normalize()));

// sampled world-space vertices of an object's meshes
function samplePoints(object, stride = 3) {
  const points = [];
  object.updateMatrixWorld(true);
  object.traverse((mesh) => {
    const position = mesh.isMesh && mesh.geometry.attributes.position;
    if (!position) return;
    for (let k = 0; k < position.count; k += stride) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, k).applyMatrix4(mesh.matrixWorld));
    }
  });
  return points;
}

// the joint between two parts: the middle of where their surfaces touch
export function jointBetween(a, b) {
  const cell = 0.01;
  const key = (x, y, z) => `${x},${y},${z}`;
  const grid = new Map();
  samplePoints(b).forEach((p) => {
    const k = key(Math.floor(p.x / cell), Math.floor(p.y / cell), Math.floor(p.z / cell));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(p);
  });
  const sum = new THREE.Vector3();
  let count = 0;
  samplePoints(a).forEach((p) => {
    const i = Math.floor(p.x / cell); const j = Math.floor(p.y / cell); const l = Math.floor(p.z / cell);
    let near = false;
    for (let x = -1; x <= 1 && !near; x += 1) {
      for (let y = -1; y <= 1 && !near; y += 1) {
        for (let z = -1; z <= 1 && !near; z += 1) {
          near = (grid.get(key(i + x, j + y, l + z)) || []).some((q) => q.distanceTo(p) < 0.008);
        }
      }
    }
    if (near) { sum.add(p); count += 1; }
  });
  return count ? sum.divideScalar(count) : center(a).add(center(b)).multiplyScalar(0.5);
}

// the far end of the elbow part's motor, which reaches up inside the upper arm
function shaftEnd(elbow, hinge) {
  const points = samplePoints(elbow, 1);
  const reach = Math.max(...points.map((p) => p.distanceTo(hinge)));
  const tip = new THREE.Box3().setFromPoints(points.filter((p) => p.distanceTo(hinge) > reach - 0.006));
  return tip.getCenter(new THREE.Vector3());
}

// two-bone IK: the elbow position that puts the hand at goal, bending toward pole
function solveElbow(shoulder, goal, upperLen, lowerLen, pole) {
  const toGoal = goal.clone().sub(shoulder);
  const d = THREE.MathUtils.clamp(toGoal.length(), Math.abs(upperLen - lowerLen) + 1e-4, upperLen + lowerLen - 1e-4);
  const u = toGoal.normalize();
  const a = (upperLen * upperLen - lowerLen * lowerLen + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(upperLen * upperLen - a * a, 0));
  const v = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
  return shoulder.clone().addScaledVector(u, a).addScaledVector(v, h);
}

export default function poseHandsBehindHead(robot) {
  if (!robot) return;
  robot.updateMatrixWorld(true);
  const get = (name) => robot.getObjectByName(name);
  const head = get('ALD_Head_ps1');
  const trunk = get('ALD_Trunk_ps1');
  const pelvis = ['ALD_Pelvis_Left_ps1', 'ALD_Pelvis_Right_ps1'].map(get);
  if (!head || !trunk || ARMS.some((arm) => Object.values(arm).some((name) => !get(name)))) return;

  // body frame
  const headCenter = center(head);
  const shoulderR = jointBetween(trunk, get(ARMS[0].shoulder));
  const shoulderL = jointBetween(trunk, get(ARMS[1].shoulder));
  const hips = pelvis.every(Boolean)
    ? center(pelvis[0]).add(center(pelvis[1])).multiplyScalar(0.5)
    : center(trunk);
  const left = shoulderL.clone().sub(shoulderR).normalize();
  const towardHead = shoulderR.clone().add(shoulderL).multiplyScalar(0.5).sub(hips).normalize();
  const front = new THREE.Vector3().crossVectors(left, towardHead).normalize();
  const body = (out, o) => out.clone().multiplyScalar(o.out)
    .addScaledVector(towardHead, o.head).addScaledVector(front, o.front);
  const headBack = Math.min(...samplePoints(head, 5).map((p) => p.clone().sub(headCenter).dot(front)));

  ARMS.forEach((arm, index) => {
    const [shoulder, upperArm, elbow, forearm, hand] =
      [arm.shoulder, arm.upperArm, arm.elbow, arm.forearm, arm.hand].map(get);
    const whole = [shoulder, upperArm, elbow, forearm, hand];
    const lower = [elbow, forearm, hand];
    const out = index === 0 ? left.clone().negate() : left.clone();

    const S = index === 0 ? shoulderR : shoulderL;
    const E = jointBetween(upperArm, elbow);
    const K = jointBetween(elbow, forearm); // the hinge the forearm folds on
    const shaft = shaftEnd(elbow, K);
    const W = jointBetween(forearm, hand);
    const H = center(hand);
    const upperLen = E.distanceTo(S);
    const lowerLen = H.distanceTo(E);

    const goal = headCenter.clone()
      .addScaledVector(front, headBack - HAND_HALF)
      .addScaledVector(out, HAND_OUT)
      .addScaledVector(towardHead, HAND_HEAD);
    const elbowAt = solveElbow(S, goal, upperLen, lowerLen, body(out, ELBOW_POLE));

    // shoulder: swing the whole arm so the elbow lands on its spot
    const m1 = turnAbout(S, E.clone().sub(S), elbowAt.clone().sub(S));
    whole.forEach((p) => applyWorld(p, m1));
    let handAt = H.clone().applyMatrix4(m1);
    let wristAt = W.clone().applyMatrix4(m1);
    const hingeAt = K.clone().applyMatrix4(m1);
    const shaftDir = hingeAt.clone().sub(shaft.applyMatrix4(m1)).normalize();

    // elbow: roll about the motor's shaft until the forearm is in the plane of
    // the goal, then fold the forearm about its hinge onto it
    const flat = (v) => v.clone().addScaledVector(shaftDir, -v.dot(shaftDir));
    const want = flat(goal.clone().sub(hingeAt));
    const have = flat(handAt.clone().sub(hingeAt));
    const roll = Math.atan2(new THREE.Vector3().crossVectors(have, want).dot(shaftDir), have.dot(want));
    const m2 = spinAbout(hingeAt, shaftDir, roll);
    lower.forEach((p) => applyWorld(p, m2));
    handAt = handAt.applyMatrix4(m2);
    wristAt = wristAt.applyMatrix4(m2);
    const m3 = turnAbout(hingeAt, handAt.clone().sub(hingeAt), goal.clone().sub(hingeAt));
    [forearm, hand].forEach((p) => applyWorld(p, m3));
    wristAt = wristAt.applyMatrix4(m3);

    // wrist: roll the hand about the forearm so it lies flattest on the head
    const axis = wristAt.clone().sub(hingeAt).normalize();
    const points = samplePoints(hand, 9);
    let best = { angle: 0, span: Infinity };
    for (let t = 0; t < TWISTS; t += 1) {
      const angle = (t / TWISTS) * Math.PI * 2;
      const m = spinAbout(wristAt, axis, angle);
      const along = points.map((p) => p.clone().applyMatrix4(m).dot(front));
      const span = Math.max(...along) - Math.min(...along);
      if (span < best.span - 1e-4) best = { angle, span };
    }
    applyWorld(hand, spinAbout(wristAt, axis, best.angle));
  });
}
