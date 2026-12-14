import * as THREE from 'three';
import NOW_PLAYING from '../data/nowPlaying';

// "Currently listening to": a vinyl record in a shallow square frame on the
// back wall behind the plant. It's the ix_now_playing hotspot. The label is a
// simple made-up design with the song title, not the album art.
const CENTER = [0.42, 1.66]; // room x, y on the back wall (inner face at z = 0)
const FRAME = 0.36; // frame outer size, meters
const DEPTH = 0.03;

function labelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E4572E';
  ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F6E7CF';
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(NOW_PLAYING.title, 128, 92);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(NOW_PLAYING.artist, 128, 190);
  ctx.fillStyle = '#1B1B1D';
  ctx.beginPath(); ctx.arc(128, 128, 9, 0, Math.PI * 2); ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export default function addWallRecord(scene) {
  const group = new THREE.Group();
  group.name = 'ix_now_playing';
  group.position.set(CENTER[0], CENTER[1], 0);

  // frame: four wooden sides around a cream backing
  const wood = new THREE.MeshStandardMaterial({ color: '#8A5A3B', roughness: 0.7 });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(FRAME, FRAME, 0.004),
    new THREE.MeshStandardMaterial({ color: '#EFE8DA', roughness: 0.9 }));
  backing.position.z = 0.002;
  group.add(backing);
  const side = 0.02;
  [[0, (FRAME - side) / 2, FRAME, side], [0, -(FRAME - side) / 2, FRAME, side],
    [(FRAME - side) / 2, 0, side, FRAME], [-(FRAME - side) / 2, 0, side, FRAME]].forEach(([x, y, w, h]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, DEPTH), wood);
    bar.position.set(x, y, DEPTH / 2);
    group.add(bar);
  });

  // the record, with grooves suggested by a few rings
  const vinyl = new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.28, metalness: 0.25 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.152, 64), vinyl);
  disc.position.z = 0.012;
  group.add(disc);
  const groove = new THREE.MeshStandardMaterial({ color: '#2A2A2E', roughness: 0.4, metalness: 0.2 });
  [0.07, 0.1, 0.13].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.002, 64), groove);
    ring.position.z = 0.0125;
    group.add(ring);
  });
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.05, 48),
    new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.6 }));
  label.position.z = 0.013;
  label.rotation.z = -0.25;
  group.add(label);

  scene.add(group);
  return group;
}
