import * as THREE from 'three';
import RECORDS from '../data/nowPlaying';

// Records hung on the walls in shallow square frames (src/data/nowPlaying.js).
// Each is a hotspot; clicking one pops up the music player and plays it. The
// labels are simple made-up designs with the song title, not album art.
const FRAME = 0.42; // frame outer size, meters
const DEPTH = 0.03;
const RADIUS = 0.18; // the record

function labelTexture(record) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = record.labelColor;
  ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F6E7CF';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(record.title.split('/')[0], 128, 92, 220);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(record.artist, 128, 190, 200);
  ctx.fillStyle = '#1B1B1D';
  ctx.beginPath(); ctx.arc(128, 128, 9, 0, Math.PI * 2); ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeRecord(record) {
  const group = new THREE.Group();
  group.name = record.key;
  if (record.wall === 'left') {
    group.position.set(0, record.at[1], record.at[0]);
    group.rotation.y = Math.PI / 2; // face +x, into the room
  } else {
    group.position.set(record.at[0], record.at[1], 0);
  }

  // frame: four wooden sides around a cream backing
  const wood = new THREE.MeshStandardMaterial({ color: '#8A5A3B', roughness: 0.7 });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(FRAME, FRAME, 0.004),
    new THREE.MeshStandardMaterial({ color: '#EFE8DA', roughness: 0.9 }));
  backing.position.z = 0.002;
  group.add(backing);
  const side = 0.022;
  [[0, (FRAME - side) / 2, FRAME, side], [0, -(FRAME - side) / 2, FRAME, side],
    [(FRAME - side) / 2, 0, side, FRAME], [-(FRAME - side) / 2, 0, side, FRAME]].forEach(([x, y, w, h]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, DEPTH), wood);
    bar.position.set(x, y, DEPTH / 2);
    group.add(bar);
  });

  // the record, with grooves suggested by a few rings
  const vinyl = new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.28, metalness: 0.25 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(RADIUS, 64), vinyl);
  disc.position.z = 0.012;
  group.add(disc);
  const groove = new THREE.MeshStandardMaterial({ color: '#2A2A2E', roughness: 0.4, metalness: 0.2 });
  [0.46, 0.64, 0.82].forEach((f) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(RADIUS * f, RADIUS * f + 0.002, 64), groove);
    ring.position.z = 0.0125;
    group.add(ring);
  });
  const label = new THREE.Mesh(new THREE.CircleGeometry(RADIUS * 0.34, 48),
    new THREE.MeshStandardMaterial({ map: labelTexture(record), roughness: 0.6 }));
  label.position.z = 0.013;
  label.rotation.z = -0.25;
  group.add(label);
  return group;
}

export default function addWallRecords(scene) {
  return RECORDS.map((record) => {
    const group = makeRecord(record);
    scene.add(group);
    return group;
  });
}
