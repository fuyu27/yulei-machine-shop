import * as THREE from 'three';

// Decor for two of the shelf's cubbies (not clickable): a row of books in one
// and vinyl records in another. Cubbies open toward +x; their floors and side
// walls are listed below in room meters.
const BOOK_CUBBY = { floorY: 0.562, front: 0.39, z: [0.963, 1.301] }; // top row, nearest the back wall
const RECORD_CUBBY = { floorY: 0.562, front: 0.39, z: [2.016, 2.353] }; // top row, nearest the room's front

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const BOOK_COLORS = ['#2F4B7C', '#8C2D2D', '#3E6B48', '#D9C9A3', '#1F1F24', '#B5651D', '#6A4C93', '#E8E2D0', '#24585E', '#A33B5A'];

// spine: book color with a couple of bands and a light title bar
function spineTexture(color, rand) {
  return canvasTexture(64, 256, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    const light = ['#E8E2D0', '#D9C9A3'].includes(color);
    const ink = light ? '#2A2A2A' : '#E9D9A6';
    ctx.fillStyle = ink;
    ctx.fillRect(0, 18, w, 4);
    ctx.fillRect(0, h - 22, w, 4);
    const top = 50 + rand() * 30;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(w * 0.38, top, w * 0.24, 90 + rand() * 50);
    ctx.globalAlpha = 1;
  });
}

function addBooks(scene) {
  const rand = rng(22);
  const group = new THREE.Group();
  group.name = 'shelf_books';
  const pages = new THREE.MeshStandardMaterial({ color: '#F1EBDD', roughness: 0.9 });
  let z = BOOK_CUBBY.z[0] + 0.012;
  const zEnd = BOOK_CUBBY.z[1] - 0.16; // leave room for a small stack lying flat
  while (z < zEnd) {
    const t = 0.018 + rand() * 0.03; // thickness
    if (z + t > zEnd) break;
    const h = 0.19 + rand() * 0.09;
    const d = 0.13 + rand() * 0.06;
    const color = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
    const cover = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
    const spine = new THREE.MeshStandardMaterial({ map: spineTexture(color, rand), roughness: 0.7 });
    // BoxGeometry material order: +x (spine, facing out), -x, +y, -y, +z, -z
    const book = new THREE.Mesh(new THREE.BoxGeometry(d, h, t), [spine, pages, pages, pages, cover, cover]);
    book.position.set(BOOK_CUBBY.front - 0.01 - d / 2, BOOK_CUBBY.floorY + h / 2, z + t / 2);
    group.add(book);
    z += t + 0.001;
  }
  // small stack lying flat at the end
  let y = BOOK_CUBBY.floorY;
  [[0.2, 0.03, '#3E6B48'], [0.18, 0.025, '#E8E2D0'], [0.16, 0.035, '#8C2D2D']].forEach(([w, t, color], i) => {
    const book = new THREE.Mesh(new THREE.BoxGeometry(w, t, 0.13),
      [new THREE.MeshStandardMaterial({ color, roughness: 0.75 }), pages, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }), pages, pages, pages]);
    book.position.set(BOOK_CUBBY.front - 0.02 - w / 2, y + t / 2, BOOK_CUBBY.z[1] - 0.08);
    book.rotation.y = (i - 1) * 0.08;
    group.add(book);
    y += t;
  });
  scene.add(group);
}

// abstract sleeve art (made up, not real album covers)
function sleeveTexture(i) {
  const palettes = [
    ['#F2C14E', '#F78154', '#4D9078'], ['#1B1B3A', '#693668', '#E9E3B4'], ['#E4572E', '#29335C', '#F3A712'],
    ['#A8C686', '#669BBC', '#FDF0D5'], ['#111111', '#EDEDED', '#D7263D'], ['#F4D6CC', '#C83E4D', '#32373B'],
  ];
  const [a, b, c] = palettes[i % palettes.length];
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = b;
    if (i % 3 === 0) {
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.55, w * 0.32, 0, Math.PI * 2); ctx.fill();
    } else if (i % 3 === 1) {
      for (let k = 0; k < 6; k++) ctx.fillRect(0, k * 44 + 10, w, 18);
    } else {
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.fill();
    }
    ctx.fillStyle = c;
    ctx.fillRect(w * 0.08, h * 0.08, w * 0.35, h * 0.05);
  });
}

function addRecords(scene) {
  const rand = rng(45);
  const group = new THREE.Group();
  group.name = 'shelf_records';
  const size = 0.305; // 12" sleeve
  const edge = new THREE.MeshStandardMaterial({ color: '#2B2B2B', roughness: 0.8 });
  // a row of sleeves standing on edge, spines out, leaning slightly
  const count = 16;
  for (let i = 0; i < count; i++) {
    const t = 0.005;
    const color = ['#2B2B2B', '#D9D2C3', '#7A2E2E', '#2E4A6B', '#C9A227', '#4E7A4E'][Math.floor(rand() * 6)];
    const spine = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
    const face = new THREE.MeshStandardMaterial({ map: sleeveTexture(i), roughness: 0.75 });
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(size, size, t), [spine, edge, edge, edge, face, face]);
    sleeve.geometry.translate(0, size / 2, 0);
    sleeve.position.set(RECORD_CUBBY.front - 0.005 - size / 2, RECORD_CUBBY.floorY, RECORD_CUBBY.z[0] + 0.015 + i * 0.0062);
    sleeve.rotation.x = -0.06; // lean toward the cubby wall
    group.add(sleeve);
  }
  // one record out of its sleeve, leaning against the row at an angle
  const vinyl = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.002, 64),
    new THREE.MeshStandardMaterial({ color: '#0D0D0D', roughness: 0.3, metalness: 0.2 }));
  disc.rotation.x = Math.PI / 2;
  vinyl.add(disc);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.0025, 32),
    new THREE.MeshStandardMaterial({ color: '#E4572E', roughness: 0.6 }));
  label.rotation.x = Math.PI / 2;
  vinyl.add(label);
  vinyl.position.set(RECORD_CUBBY.front - 0.17, RECORD_CUBBY.floorY + 0.15, RECORD_CUBBY.z[1] - 0.06);
  vinyl.rotation.x = 0.3;
  group.add(vinyl);
  scene.add(group);
}

export default function addShelfDecor(scene) {
  addBooks(scene);
  addRecords(scene);
}
