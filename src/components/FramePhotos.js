import * as THREE from 'three';
import FRAME_PHOTOS, { LEFT_WALL_LAYOUT } from '../data/framePhotos';

const MATCH_TOLERANCE = 0.03; // meters between a frame's center and its entry's `at`
const FRONT_OFFSET = 0.0015; // photo sits just proud of the frame's front face

// Puts a photo inside each picture frame listed in src/data/framePhotos.js.
// Frames are the meshes of the ix_frames hotspot; each is a thin box on the
// left wall (thin along x) or the back wall (thin along z). Returns the photo
// meshes so they can join the hotspot.
export default function addFramePhotos(frameMeshes, scene) {
  const loader = new THREE.TextureLoader();
  const photos = [];

  frameMeshes.forEach((frame) => {
    const box = new THREE.Box3().setFromObject(frame);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const wall = size.x < size.z ? 'left' : 'back';
    const along = wall === 'left' ? center.z : center.x;
    const entry = FRAME_PHOTOS[wall].find(({ at }) =>
      Math.abs(at[0] - along) < MATCH_TOLERANCE && Math.abs(at[1] - center.y) < MATCH_TOLERANCE);
    if (!entry) return;

    // the frame's own border stays visible around the photo
    const w = wall === 'left' ? size.z : size.x;
    const h = size.y;
    const border = Math.max(0.012, Math.min(w, h) * 0.1);
    const pw = w - 2 * border;
    const ph = h - 2 * border;

    const material = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0 });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), material);
    if (wall === 'left') {
      photo.position.set(box.max.x + FRONT_OFFSET, center.y, center.z);
      photo.rotation.y = Math.PI / 2; // face +x, into the room
    } else {
      photo.position.set(center.x, center.y, box.max.z + FRONT_OFFSET);
    }
    photo.userData.frame = frame;
    photo.userData.src = entry.src;
    scene.add(photo);
    photos.push(photo);

    loader.load(entry.src, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      // crop like CSS object-fit: cover
      const imageAspect = texture.image.width / texture.image.height;
      const frameAspect = pw / ph;
      if (imageAspect > frameAspect) {
        texture.repeat.set(frameAspect / imageAspect, 1);
      } else {
        texture.repeat.set(1, imageAspect / frameAspect);
      }
      texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
      material.map = texture;
      material.needsUpdate = true;
    });
  });

  return photos;
}

// Re-hangs the left wall's photos in the tidy rows of LEFT_WALL_LAYOUT
// (src/data/framePhotos.js) and hides the left wall frames that have no
// photo. Each frame and its photo move together. Returns the hidden frames.
export function arrangeLeftWallFrames(frameMeshes, photos) {
  const onLeftWall = (mesh) => new THREE.Box3().setFromObject(mesh).max.x < 0.1;
  const framed = new Set(photos.map((photo) => photo.userData.frame));
  const empty = frameMeshes.filter((mesh) => !mesh.userData.frame && onLeftWall(mesh) && !framed.has(mesh));
  empty.forEach((mesh) => { mesh.visible = false; });

  const bySrc = new Map(photos.map((photo) => [photo.userData.src, photo]));
  const { centerZ, gap, rows, jitter } = LEFT_WALL_LAYOUT;
  // fixed pseudo-random offsets so the rows don't look ruler-straight
  let seed = 7;
  const wobble = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return (seed / 233280) * 2 - 1; // -1..1
  };
  rows.forEach(({ y, photos: srcs }) => {
    const row = srcs.map((src) => bySrc.get(src)).filter(Boolean);
    const widths = row.map((photo) => new THREE.Box3().setFromObject(photo.userData.frame).getSize(new THREE.Vector3()).z);
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (row.length - 1);
    // left to right as seen from inside the room is toward -z
    let edge = centerZ + total / 2;
    row.forEach((photo, i) => {
      const frame = photo.userData.frame;
      const box = new THREE.Box3().setFromObject(frame);
      const center = box.getCenter(new THREE.Vector3());
      const dy = wobble() * jitter;
      const extraGap = wobble() * jitter * 0.6;
      const delta = new THREE.Vector3(0, y + dy - center.y, edge - widths[i] / 2 - center.z);
      edge -= widths[i] + gap + extraGap;
      // move the frame (in its parent's space) and its photo by the same amount
      const world = frame.getWorldPosition(new THREE.Vector3()).add(delta);
      frame.position.copy(frame.parent.worldToLocal(world));
      frame.updateMatrixWorld(true);
      photo.position.add(delta);
    });
  });
  return empty;
}
