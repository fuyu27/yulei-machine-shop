import * as THREE from 'three';

// Rubber treads for Grocery Getter. The real robot runs tracks around its
// sprockets, but they were left out of the CAD (they crashed Fusion), so the
// model only has the bare sprockets. This wraps a cleated tread loop around the
// front and back sprocket pair on each side.
// Model coordinates (meters, before the robot's 1.6x scale): origin at bottom
// center, +Z forward. Measured from grocery_getter.glb (mesh Body1008, the
// sprockets): ground contact at x 0.095..0.132 on each side, sprocket radius
// 0.035, axles at z -0.0965 and 0.1357.
const SPROCKET = { y: 0.035, z: [-0.0965, 0.1357], x: [0.0953, 0.1323] };
const OUTER_R = 0.037; // just outside the sprocket teeth
const THICKNESS = 0.0065;
const CLEAT = { pitch: 0.011, height: 0.0035, length: 0.0045 };

const rubber = new THREE.MeshStandardMaterial({ color: '#232325', roughness: 0.92, metalness: 0 });

// The loop's outline in the side view: two half circles joined by straight runs.
// u runs along +Z, v up.
function stadium(r, za, zb, cy, holeOf) {
  const path = holeOf ? new THREE.Path() : new THREE.Shape();
  path.absarc(zb, cy, r, -Math.PI / 2, Math.PI / 2, false); // front, around the front sprocket
  path.absarc(za, cy, r, Math.PI / 2, (3 * Math.PI) / 2, false); // back
  path.closePath();
  return path;
}

// Points evenly spaced around the outer loop, each with its outward normal.
function aroundLoop(r, za, zb, cy, pitch) {
  const straight = zb - za;
  const total = 2 * straight + 2 * Math.PI * r;
  const n = Math.round(total / pitch);
  const out = [];
  for (let i = 0; i < n; i++) {
    let s = (i / n) * total;
    if (s < straight) { out.push({ u: za + s, v: cy - r, a: -Math.PI / 2 }); continue; } // bottom run, going forward
    s -= straight;
    if (s < Math.PI * r) { const a = -Math.PI / 2 + s / r; out.push({ u: zb + r * Math.cos(a), v: cy + r * Math.sin(a), a }); continue; }
    s -= Math.PI * r;
    if (s < straight) { out.push({ u: zb - s, v: cy + r, a: Math.PI / 2 }); continue; } // top run, going back
    s -= straight;
    const a = Math.PI / 2 + s / r;
    out.push({ u: za + r * Math.cos(a), v: cy + r * Math.sin(a), a });
  }
  return out;
}

function tread(side) {
  const [za, zb] = SPROCKET.z;
  const width = SPROCKET.x[1] - SPROCKET.x[0] + 0.004;
  const shape = stadium(OUTER_R, za, zb, SPROCKET.y);
  shape.holes.push(stadium(OUTER_R - THICKNESS, za, zb, SPROCKET.y, true));
  const belt = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 24 }), rubber);
  // shape x -> model +Z, shape y -> up, extrusion -> model -X
  belt.rotation.y = -Math.PI / 2;
  const group = new THREE.Group();
  group.add(belt);

  // cleats on the outside, across the tread's width
  const cleats = aroundLoop(OUTER_R, za, zb, SPROCKET.y, CLEAT.pitch);
  const cleatGeo = new THREE.BoxGeometry(width, CLEAT.height, CLEAT.length);
  const inst = new THREE.InstancedMesh(cleatGeo, rubber, cleats.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3(1, 0, 0);
  cleats.forEach(({ u, v, a }, i) => {
    // box's local +y points out of the loop
    q.setFromAxisAngle(axis, Math.PI / 2 - a);
    const out = OUTER_R + CLEAT.height / 2 - 0.0005;
    const cu = u + (out - OUTER_R) * Math.cos(a);
    const cv = v + (out - OUTER_R) * Math.sin(a);
    m.compose(new THREE.Vector3(-width / 2, cv, cu), q, new THREE.Vector3(1, 1, 1));
    inst.setMatrixAt(i, m);
  });
  group.add(inst);

  // place it over the sprockets: the belt spans x 0..-width in the group
  const outerX = SPROCKET.x[1] + 0.002;
  group.position.x = side > 0 ? outerX : -outerX + width;
  group.name = side > 0 ? 'tread_right' : 'tread_left';
  return group;
}

export default function addGroceryGetterTracks(robot) {
  robot.add(tread(1), tread(-1));
}
