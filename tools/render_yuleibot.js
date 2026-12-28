import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment';
import { applyWorld, center, jointBetween, spinAbout, turnAbout } from '../src/components/RobotPose';

const SIZE = 800;
const VIEW = { x: 0.04, y: 0.485, height: 1.1, distance: 3 }; // meters, in the robot's frame
// arm directions in the robot's frame: +x its left, +y up, +z out of the chest
const WAVE = { upper: [0.86, -0.28, 0.05], fore: [0.12, 1, 0.05], roll: 4.71, wrist: 5.5 };
const REST = { upper: [-0.36, -1, 0.05], fore: [-0.12, -1, 0.3], roll: 0, wrist: 0 };

const loader = new GLTFLoader();
loader.setDRACOLoader(new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/'));
const gltf = await loader.loadAsync('/models/yulei_machine_shop_optimized.glb');
const robot = gltf.scene.getObjectByName('ix_yuleibot');
const get = (name) => robot.getObjectByName(name);
gltf.scene.updateMatrixWorld(true);

// stand it up: hips at the origin, spine up, chest toward +z
const hips = center(get('ALD_Pelvis_Left_ps1')).add(center(get('ALD_Pelvis_Right_ps1'))).multiplyScalar(0.5);
const left = center(get('ALD_Shoulder_left_ps1')).sub(center(get('ALD_Shoulder_Right_ps1'))).normalize();
const up = center(get('ALD_Head_ps1')).sub(hips);
up.addScaledVector(left, -up.dot(left)).normalize();
const stand = new THREE.Matrix4().makeBasis(left, up, new THREE.Vector3().crossVectors(left, up)).setPosition(hips).invert();
const world = stand.multiply(robot.matrixWorld);
const scene = new THREE.Scene();
scene.add(robot);
world.decompose(robot.position, robot.quaternion, robot.scale);
robot.updateMatrixWorld(true);
const LEGS = /Ankle|Foot|Hip|Thigh|Tibia|Pelvis/;
robot.children.filter((part) => LEGS.test(part.name)).forEach((part) => part.removeFromParent());

const v = (a) => new THREE.Vector3(...a).normalize();
// Moves an arm the way the real one does. The shoulder points the upper arm
// (rolled about itself); the elbow part's motor stays inside the upper arm, so
// it only turns about it, until its hinge faces the right way; the forearm
// folds on that hinge; the hand rolls about the forearm. Returns the hinge.
function poseArm(names, { upper, fore, roll, wrist }) {
  const [shoulder, upperArm, elbow, forearm, hand] = names.map(get);
  const whole = [shoulder, upperArm, elbow, forearm, hand];
  const S = jointBetween(get('ALD_Trunk_ps1'), shoulder);
  const E = jointBetween(upperArm, elbow);
  const H = jointBetween(elbow, forearm);
  const W = jointBetween(forearm, hand);
  const move = (parts, m, ...points) => {
    parts.forEach((part) => applyWorld(part, m));
    points.forEach((point) => point.applyMatrix4(m));
  };
  const axis = v(upper);
  move(whole, turnAbout(S, E.clone().sub(S), axis), E, H, W);
  move([shoulder, upperArm], spinAbout(E, axis, roll));
  // angle about the upper arm between where the forearm points and should
  const flat = (a) => a.clone().addScaledVector(axis, -a.dot(axis));
  const have = flat(W.clone().sub(H));
  const want = flat(v(fore));
  const turn = Math.atan2(new THREE.Vector3().crossVectors(have, want).dot(axis), have.dot(want));
  move([elbow, forearm, hand], spinAbout(E, axis, turn), H, W);
  move([forearm, hand], turnAbout(H, W.clone().sub(H), v(fore)), W);
  move([hand], spinAbout(W, v(fore), wrist));
  return H;
}
const elbow = poseArm(['ALD_Shoulder_left_ps1', 'ALD_Arm_Left_ps1', 'ALD_Elbow_Left_ps1', 'ALD_Fixed_Arm_Left_ps1', 'ALD_MHand_ps2'], WAVE);
poseArm(['ALD_Shoulder_Right_ps1', 'ALD_Arm_Right_ps1', 'ALD_Elbow_Right_ps1', 'ALD_Fixed_Arm_Right_ps1', 'ALD_MHand_ps1'], REST);
const neck = jointBetween(get('ALD_Neck_ps1'), get('ALD_Head_ps1'));

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(SIZE, SIZE);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.AmbientLight('#FFFFFF', 0.9));
const key = new THREE.DirectionalLight('#FFF6EA', 1.7); // from the viewer, a little above
key.position.set(0.25, 1.1, 3);
scene.add(key);

const camera = new THREE.PerspectiveCamera(2 * THREE.MathUtils.radToDeg(Math.atan(VIEW.height / 2 / VIEW.distance)), 1, 0.1, 10);
camera.position.set(VIEW.x, VIEW.y, VIEW.distance);
camera.updateMatrixWorld(true);

const headPart = get('ALD_Head_ps1');
const armParts = ['ALD_Fixed_Arm_Left_ps1', 'ALD_MHand_ps2'].map(get);
const upperArmParts = ['ALD_Shoulder_left_ps1', 'ALD_Arm_Left_ps1', 'ALD_Elbow_Left_ps1'].map(get);

const under = (object, ancestors) => {
  for (let o = object; o; o = o.parent) if (ancestors.includes(o)) return true;
  return false;
};
scene.traverse((o) => {
  if (!o.isMesh) return;
  o.material = o.material.clone();
  o.material.envMapIntensity = 0.45;
});
// draws only `show`; `occlude` parts hide what's behind them without being drawn
function layer(name, show, occlude = []) {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const shown = show(o);
    const mask = !shown && under(o, occlude);
    o.visible = shown || mask;
    o.material.colorWrite = !mask;
    o.renderOrder = mask ? -1 : 0;
  });
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/webp', 0.9);
  const img = Object.assign(new Image(), { src: url, title: name, width: 260 });
  document.body.append(img);
  return url;
}
const layers = {
  body: layer('body', (o) => !under(o, [headPart, ...upperArmParts, ...armParts])),
  upper_arm: layer('upper_arm', (o) => under(o, upperArmParts), [get('ALD_Trunk_ps1')]),
  arm: layer('arm', (o) => under(o, armParts)),
  head: layer('head', (o) => under(o, [headPart])),
};

const percent = (point) => {
  const p = point.clone().project(camera);
  return [(p.x + 1) * 50, (1 - p.y) * 50].map((n) => `${n.toFixed(1)}%`).join(' ');
};
const pivots = { elbow: percent(elbow), neck: percent(neck) };
document.body.append(Object.assign(document.createElement('pre'), { textContent: JSON.stringify(pivots, null, 2) }));
// for scripts driving this page
window.LAYERS = layers;
window.READY = JSON.stringify(pivots);
