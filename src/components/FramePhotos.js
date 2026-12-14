import * as THREE from 'three';
import FRAME_PHOTOS from '../data/framePhotos';

const MATCH_TOLERANCE = 0.03; // meters between a frame's center and its entry's `at`
const FRONT_OFFSET = 0.0015; // photo sits just proud of the frame's front face

// Puts a photo inside each picture frame listed in src/data/framePhotos.js.
// Frames are the meshes of the ix_frames hotspot; each is a thin box on the
// left wall (thin along x) or the back wall (thin along z). Returns the photo
// meshes so they can join the hotspot.
// leftWallShift: how far the left-wall frames were slid along z at runtime
// (the `at` positions in framePhotos.js are from the original model).
export default function addFramePhotos(frameMeshes, scene, leftWallShift = 0) {
  const loader = new THREE.TextureLoader();
  const photos = [];

  frameMeshes.forEach((frame) => {
    const box = new THREE.Box3().setFromObject(frame);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const wall = size.x < size.z ? 'left' : 'back';
    const along = wall === 'left' ? center.z - leftWallShift : center.x;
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
