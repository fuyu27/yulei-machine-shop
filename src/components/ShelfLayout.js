import * as THREE from 'three';

// Makes the project shelf bigger and arranges what's on and in it.
//
// The shelf (from the GLB) is scaled up by SCALE about its back corner at the
// lamp end, so it grows toward the plant corner (the plant was moved over
// toward the chair to make room), forward into the room, and up. What sits
// in its cubbies keeps its own size and rides along to the same spot in its
// (now bigger) cubby, except for the moves below.
//
// Seen from the shelf view, left to right:
//   top:        Rombah, Geiger Guzzler (spread evenly)
//   top row:    records, MBot, embedded board, (empty)
//   bottom row: (empty), FRC trophy, FRC robot model, books
const SCALE = 1.2;
const PIVOT = new THREE.Vector3(0.005, 0.155, 2.393); // back, bottom, lamp-end corner
// cubby centers along the original shelf (room z), left to right in the shelf view
const CUBBY_Z = [2.1845, 1.8335, 1.4835, 1.132];
const BOTTOM_FLOOR_Y = 0.195; // original bottom cubby floor
const TOP_FLOOR_Y = 0.562; // original top-row cubby floor
const CUBBY_HEADROOM = 0.03; // space kept above the FRC robot in its cubby
const FRC_CUBBY = 2;
const TROPHY_CUBBY = 1;

const pivotMatrix = new THREE.Matrix4()
  .makeTranslation(PIVOT.x, PIVOT.y, PIVOT.z)
  .multiply(new THREE.Matrix4().makeScale(SCALE, SCALE, SCALE))
  .multiply(new THREE.Matrix4().makeTranslation(-PIVOT.x, -PIVOT.y, -PIVOT.z));

// where a room point ends up once the shelf is scaled
const scaled = (point) => point.clone().applyMatrix4(pivotMatrix);

// applies a room-space transform to an object, whatever its parent's
// transform (the GLB's groups are in inches and rotated)
function applyWorld(object, matrix) {
  object.updateWorldMatrix(true, false);
  const local = object.parent.matrixWorld.clone().invert().multiply(matrix).multiply(object.matrixWorld);
  local.decompose(object.position, object.quaternion, object.scale);
  object.updateMatrixWorld(true);
}

const bounds = (object) => new THREE.Box3().setFromObject(object);
const bottomCenter = (box) => new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2);
const translate = (v) => new THREE.Matrix4().makeTranslation(v.x, v.y, v.z);

const scaleAbout = (point, k) => translate(point)
  .multiply(new THREE.Matrix4().makeScale(k, k, k))
  .multiply(translate(point.clone().negate()));

// moves an item so its bottom center lands on `target`
function moveTo(item, target) {
  const anchor = bottomCenter(bounds(item));
  applyWorld(item, translate(target.clone().sub(anchor)));
}

export default function enlargeShelf(scene, { shelf, cubbyItems, books, trophy, frcRobot, rombah, geiger }) {
  if (!shelf) return;
  scene.updateMatrixWorld(true);
  const before = bounds(shelf);
  applyWorld(shelf, pivotMatrix);
  const after = bounds(shelf);
  const topY = after.max.y;

  // cubby contents: same size, same spot in the bigger cubby
  [...cubbyItems, books].filter(Boolean).forEach((item) => {
    const anchor = bottomCenter(bounds(item));
    applyWorld(item, translate(scaled(anchor).sub(anchor)));
  });

  // books drop straight down to the bottom cubby below them
  if (books) {
    const drop = (TOP_FLOOR_Y - BOTTOM_FLOOR_Y) * SCALE;
    applyWorld(books, translate(new THREE.Vector3(0, -drop, 0)));
  }

  const cubbyFloor = (i, x) => scaled(new THREE.Vector3(x, BOTTOM_FLOOR_Y, CUBBY_Z[i]));
  const cubbyHeight = (TOP_FLOOR_Y - 0.015 - BOTTOM_FLOOR_Y) * SCALE;

  // FRC robot model: shrunk to fit its bottom cubby, then set in it
  if (frcRobot) {
    const size = bounds(frcRobot).getSize(new THREE.Vector3());
    const k = Math.min(1, (cubbyHeight - CUBBY_HEADROOM) / size.y);
    applyWorld(frcRobot, scaleAbout(bottomCenter(bounds(frcRobot)), k));
    moveTo(frcRobot, cubbyFloor(FRC_CUBBY, 0.165)); // set back so its placard stays inside
  }
  // the trophy gets the cubby beside it, at full size again
  if (trophy) moveTo(trophy, cubbyFloor(TROPHY_CUBBY, 0.21));

  // the top: Rombah then Geiger Guzzler, spread out with equal gaps
  // between the ends and each other; each keeps how far it sits into the
  // top (wheels) and its depth
  const top = [rombah, geiger].filter(Boolean);
  const widths = top.map((item) => bounds(item).getSize(new THREE.Vector3()).z);
  const gap = (after.max.z - after.min.z - widths.reduce((sum, w) => sum + w, 0)) / (top.length + 1);
  let edge = after.max.z - gap;
  top.forEach((item, i) => {
    const box = bounds(item);
    const anchor = bottomCenter(box);
    moveTo(item, new THREE.Vector3(scaled(anchor).x, topY + (box.min.y - before.max.y), edge - widths[i] / 2));
    edge -= widths[i] + gap;
  });
}
