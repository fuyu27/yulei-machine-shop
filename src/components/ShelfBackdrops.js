import * as THREE from 'three';
import { cubbyFloorPoint } from './ShelfLayout';

// Things standing at the back of two shelf cubbies, behind their robots: a
// camera calibration checkerboard behind the MBot, and a blue states banner
// and a medal behind the FRC robot. Each returns a group so it can join its
// robot's hotspot. Room space, meters: +x faces out of the shelf, +z is left
// in the shelf view. The shelf view looks down into the cubbies, so only the
// lower part of their back is visible; everything here is kept that low.
const MBOT_CUBBY = ['top', 1];
const FRC_CUBBY = ['bottom', 2];

const std = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function mesh(geometry, material, pos, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}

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

// 9 x 7 squares (8 x 6 inner corners) on white foam board, leaning back
export function addCheckerboard(scene) {
  const W = 0.29;
  const H = 0.23;
  const LEAN = 0.16;
  const map = canvasTexture(1160, 920, (ctx, w, h) => {
    const s = 116;
    ctx.fillStyle = '#FAFAF7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#121214';
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 9; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect((w - 9 * s) / 2 + c * s, (h - 7 * s) / 2 + r * s, s, s);
      }
    }
  });
  const group = new THREE.Group();
  group.name = 'mbot_checkerboard';
  const edge = std('#EDEDE8', 0.8);
  const board = mesh(new THREE.BoxGeometry(0.006, H, W),
    [new THREE.MeshStandardMaterial({ map, roughness: 0.7 }), edge, edge, edge, edge, edge], [0, H / 2, 0]);
  group.add(board);
  const floor = cubbyFloorPoint(...MBOT_CUBBY, 0);
  group.position.set(0.07, floor.y, floor.z - 0.035);
  group.rotation.z = LEAN; // top toward the wall
  scene.add(group);
  return group;
}

// blue FRC event banner on a small stand, like the ones in the team's shop
function statesBanner() {
  const W = 0.15;
  const H = 0.215;
  const map = canvasTexture(600, 860, (ctx, w, h) => {
    ctx.fillStyle = '#23379B';
    ctx.fillRect(0, 0, w, h);
    // triangle, circle and square, linked
    ctx.lineWidth = 17;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#E0393E';
    ctx.beginPath(); ctx.moveTo(172, 192); ctx.lineTo(236, 72); ctx.lineTo(300, 192); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = '#6FA8FF';
    ctx.strokeRect(328, 92, 98, 98);
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(300, 142, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    const line = (text, y, font) => { ctx.font = `${font} Helvetica, Arial, sans-serif`; ctx.fillText(text, w / 2, y, w - 50); };
    line('FRC', 340, 'italic 900 140px');
    line('FIRST Robotics Competition', 394, 'italic 38px');
    line('STATES', 556, '900 138px');
    line('MICHIGAN STATE', 650, 'bold 54px');
    line('CHAMPIONSHIP', 712, 'bold 54px');
    line('TEAM 3322', 806, 'bold 66px');
  });
  const group = new THREE.Group();
  // the cloth, with a few soft folds
  const cloth = new THREE.PlaneGeometry(W, H, 40, 1);
  const p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / W) * Math.PI * 5) * 0.0022);
  cloth.computeVertexNormals();
  group.add(mesh(cloth, new THREE.MeshStandardMaterial({ map, roughness: 0.75, side: THREE.DoubleSide }), [0, H / 2 + 0.012, 0], [0, Math.PI / 2, 0]));
  const black = std('#1C1D21');
  const top = H + 0.013;
  group.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, W + 0.016, 12), black, [0, top, 0], [Math.PI / 2, 0, 0]));
  [-1, 1].forEach((s) => {
    group.add(mesh(new THREE.CylinderGeometry(0.0022, 0.0022, top, 10), black, [-0.006, top / 2, s * (W / 2 + 0.005)]));
    group.add(mesh(new THREE.BoxGeometry(0.045, 0.004, 0.01), black, [0, 0.002, s * (W / 2 + 0.005)]));
  });
  return group;
}

// gold medal on a red, white and blue ribbon, hanging from a small T stand
function medal() {
  const group = new THREE.Group();
  const black = std('#1C1D21');
  const gold = std('#E2B33C', 0.3, 0.7);
  const TOP = 0.2;
  group.add(mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.006, 32), black, [0, 0.003, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.0028, 0.0028, TOP, 10), black, [0, TOP / 2, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.06, 12), black, [0.006, TOP, 0], [Math.PI / 2, 0, 0]));

  const ribbon = new THREE.MeshStandardMaterial({
    map: canvasTexture(60, 16, (ctx, w, h) => {
      ['#C8242B', '#F4F4F4', '#2348B0'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * w / 3, 0, w / 3, h); });
    }),
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  // two straps from the bar, meeting in a V at the medal
  const DROP = 0.095;
  [-1, 1].forEach((s) => {
    const spread = 0.017;
    group.add(mesh(new THREE.PlaneGeometry(0.015, Math.hypot(DROP, spread)), ribbon,
      [0.011 + s * 0.0004, TOP - DROP / 2 + 0.002, s * spread / 2], [0, Math.PI / 2, 0]));
    group.children[group.children.length - 1].rotation.set(s * Math.atan(spread / DROP), Math.PI / 2, 0, 'XYZ');
  });
  const y = TOP - DROP - 0.024;
  group.add(mesh(new THREE.TorusGeometry(0.005, 0.0012, 8, 20), gold, [0.012, y + 0.026, 0], [0, Math.PI / 2, 0]));
  group.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 40), gold, [0.012, y, 0], [0, 0, Math.PI / 2]));
  group.add(mesh(new THREE.TorusGeometry(0.0225, 0.0018, 8, 40), gold, [0.014, y, 0], [0, Math.PI / 2, 0]));
  const face = canvasTexture(128, 128, (ctx, w) => {
    ctx.fillStyle = '#E2B33C';
    ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = '#7A5510';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Helvetica, Arial, sans-serif';
    ctx.fillText('FRC', w / 2, 60);
    ctx.font = 'bold 30px Helvetica, Arial, sans-serif';
    ctx.fillText('3322', w / 2, 92);
  });
  group.add(mesh(new THREE.CircleGeometry(0.021, 36), new THREE.MeshStandardMaterial({ map: face, roughness: 0.35, metalness: 0.3 }), [0.0143, y, 0], [0, Math.PI / 2, 0]));
  return group;
}

export function addFrcAwards(scene) {
  const group = new THREE.Group();
  group.name = 'frc_awards';
  const floor = cubbyFloorPoint(...FRC_CUBBY, 0);
  const banner = statesBanner();
  banner.position.set(0.08, floor.y, floor.z - 0.105);
  group.add(banner);
  const hanging = medal();
  hanging.position.set(0.09, floor.y, floor.z + 0.145);
  group.add(hanging);
  scene.add(group);
  return group;
}
