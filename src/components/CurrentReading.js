import * as THREE from 'three';

// The book currently being read, lying on the round white chair's seat
// cushion. It's the ix_current_read hotspot. The cover is a simple made-up
// design with the title and author, not the publisher's cover art.
const POSITION = [1.5, 0.505, 0.66]; // top of the seat cushion: room x, y, z
const YAW = 0.5;
const TITLE = 'CATCH-22';
const AUTHOR = 'JOSEPH HELLER';
// paperback, a little larger than life so it reads from across the room
const SIZE = { w: 0.13, h: 0.2, t: 0.034 };

function coverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 492;
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  ctx.fillStyle = '#1F3B73';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#E8DCC0';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = '#D23B2F';
  ctx.fillRect(0, h * 0.6, w, 12);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 66px "Arial Black", Arial, sans-serif';
  ctx.fillText(TITLE, w / 2, h * 0.3);
  ctx.fillStyle = '#1F3B73';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(AUTHOR, w / 2, h * 0.82);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export default function addCurrentReading(scene) {
  const book = new THREE.Group();
  book.name = 'ix_current_read';
  book.position.set(...POSITION);
  book.rotation.set(0, YAW, 0.04);

  const back = new THREE.MeshStandardMaterial({ color: '#1F3B73', roughness: 0.7 });
  const cover = new THREE.MeshStandardMaterial({ map: coverTexture(), roughness: 0.65 });
  const pages = new THREE.MeshStandardMaterial({ color: '#EFE6D2', roughness: 0.9 });
  // lying face up: cover on +y. BoxGeometry material order: +x, -x, +y, -y, +z, -z
  const body = new THREE.Mesh(new THREE.BoxGeometry(SIZE.w, SIZE.t, SIZE.h), [pages, back, cover, back, pages, pages]);
  body.position.y = SIZE.t / 2;
  book.add(body);
  // cover image runs from -z (top of the cover) to +z; turn it to read upright
  // from the room's open side
  cover.map.center.set(0.5, 0.5);
  cover.map.rotation = Math.PI;

  // bookmark ribbon sticking out of the top
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.001, 0.05),
    new THREE.MeshStandardMaterial({ color: '#C9302C', roughness: 0.6 }));
  ribbon.position.set(0.03, SIZE.t * 0.6, -SIZE.h / 2 - 0.02);
  book.add(ribbon);

  scene.add(book);
  return book;
}
