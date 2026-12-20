import * as THREE from 'three';

// The laptop on the rug (ix_resume): moves it a little toward the middle of
// the rug, closer to the robot, and dresses it up. The back of the lid gets
// the stickers from Yulei's real laptop (a photo, straightened and cropped to
// the lid), and the screen shows the resume open in a PDF viewer. Both are thin
// planes laid just off the lid, and they join the laptop's hotspot.
//
// The lid's frame, in room meters, measured from the GLB's lid mesh
// (display > Body1.081) before the move: its center, the axis out of the
// screen (toward the keyboard), the lid's up (away from the hinge) and its
// width, and how far the lid reaches along each.
const LID = {
  center: [1.0609, 0.2108, 1.8598],
  out: [0.8619, 0.0959, 0.498], // out of the screen side
  up: [-0.0902, 0.9953, -0.0354],
  across: [-0.499, -0.0144, 0.8665],
  outRange: [-0.0036, 0.0059], // back face .. screen face
  upRange: [-0.0559, 0.1871],
  acrossRange: [-0.1747, 0.1809],
};
// how far to slide the whole laptop, room x/z (toward the rug's center)
const MOVE = [0.13, -0.11];
// screen picture size (16:10-ish, inside the bezel) and how far above the
// lid's middle it sits (the bottom bezel is a little taller)
const SCREEN = { width: 0.33, height: 0.2145, raise: 0.006 };
const GAP = 0.0006; // keeps the planes from z-fighting the lid

const v = (a) => new THREE.Vector3(...a);

function plane(width, height, material, center, normal, up) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  const right = new THREE.Vector3().crossVectors(up, normal).normalize();
  const trueUp = new THREE.Vector3().crossVectors(normal, right);
  mesh.matrix.makeBasis(right, trueUp, normal).setPosition(center);
  mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
  return mesh;
}

function texture(loader, url) {
  const t = loader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// laptop: the ix_resume group. Returns the new meshes (to add to its hotspot).
export default function decorateLaptop(laptop) {
  // the GLB's groups are in inches and Z-up, so move it in room space
  laptop.updateWorldMatrix(true, false);
  const at = laptop.getWorldPosition(new THREE.Vector3());
  at.x += MOVE[0];
  at.z += MOVE[1];
  laptop.position.copy(laptop.parent.worldToLocal(at));
  laptop.updateMatrixWorld(true);

  const out = v(LID.out).normalize();
  const up = v(LID.up).normalize();
  const across = v(LID.across).normalize();
  const mid = (r) => (r[0] + r[1]) / 2;
  const center = v(LID.center)
    .add(new THREE.Vector3(MOVE[0], 0, MOVE[1]))
    .addScaledVector(up, mid(LID.upRange))
    .addScaledVector(across, mid(LID.acrossRange));
  const lidW = LID.acrossRange[1] - LID.acrossRange[0];
  const lidH = LID.upRange[1] - LID.upRange[0];
  const loader = new THREE.TextureLoader();

  const back = plane(
    lidW * 0.99,
    lidH * 0.99,
    (() => {
      // a touch of self-light so the photo reads at the room's dim level
      const map = texture(loader, '/images/Laptop/laptop_stickers.jpg');
      return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.6, metalness: 0 });
    })(),
    center.clone().addScaledVector(out, LID.outRange[0] - GAP),
    out.clone().negate(),
    up,
  );
  back.name = 'laptop_stickers';

  // a screen glows on its own, so it ignores the room's lights
  const screen = plane(
    SCREEN.width,
    SCREEN.height,
    new THREE.MeshBasicMaterial({ map: texture(loader, '/images/Laptop/laptop_screen.jpg'), color: '#e6e6e6' }),
    center.clone().addScaledVector(out, LID.outRange[1] + GAP).addScaledVector(up, SCREEN.raise),
    out,
    up,
  );
  screen.name = 'laptop_screen';

  // parent them to the (moved) laptop, keeping their room positions
  laptop.attach(back);
  laptop.attach(screen);
  return [back, screen];
}
