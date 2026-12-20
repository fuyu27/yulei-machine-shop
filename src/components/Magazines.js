import * as THREE from 'three';

// With Friends magazine beside the humanoid robot's arm, at the right edge of
// the room (the tool chest side): a copy open at the "Left Right" spread with its spine on the
// edge and one half hanging over the side, plus the closed "Pipe Dream" issue
// and the sticker sheet on the floor. Covers are painted on canvases (mockups,
// not scans). The group is the ix_magazines hotspot; clicking it opens the
// magazine photos.
const EDGE_Z = 1.62; // room z where the open magazine's spine sits on the floor's right edge
const FLOOR_EDGE_X = 2.921; // the floor's right edge (tool chest side)
const FLOOR_Y = 0.1524;
const DROOP = 1.25; // how far the hanging half bends down over the edge (radians)
const SCALE = 1; // life size, so they stay a small detail
const ISSUE = [0.21 * SCALE, 0.28 * SCALE]; // width, height of a closed issue

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const rr = i % 2 ? r * 0.35 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// Notebook-paper cover, pink bubbly title, blue pen doodles
function drawPipeDream(ctx, w, h) {
  ctx.fillStyle = '#FBFAF6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#A9C4E8';
  ctx.lineWidth = 2;
  for (let y = 70; y < h; y += 26) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.strokeStyle = '#F2A0A8';
  ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(48, h); ctx.stroke();

  ctx.save();
  ctx.translate(w * 0.5, h * 0.24);
  ctx.rotate(-0.08);
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 92px "Brush Script MT", "Snell Roundhand", cursive';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText('Pipe Dream', 0, 0);
  ctx.fillStyle = '#E8559A';
  ctx.fillText('Pipe Dream', 0, 0);
  ctx.restore();

  ctx.fillStyle = '#E8559A';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('with friends', 70, h * 0.33);

  // doodles
  ctx.strokeStyle = '#3B5CC4';
  ctx.lineWidth = 3;
  [[w * 0.8, h * 0.4, 18], [w * 0.2, h * 0.5, 14], [w * 0.7, h * 0.86, 16]].forEach(([x, y, r]) => {
    star(ctx, x, y, r); ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(w * 0.45, h * 0.62, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.45 - 46, h * 0.62); ctx.lineTo(w * 0.45 + 46, h * 0.62);
  ctx.moveTo(w * 0.45, h * 0.62 - 46); ctx.lineTo(w * 0.45, h * 0.62 + 46); ctx.stroke();
  // little figure
  ctx.fillStyle = '#2A2A33';
  ctx.beginPath(); ctx.arc(w * 0.22, h * 0.68, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7FA6E8';
  ctx.fillRect(w * 0.22 - 16, h * 0.68 + 18, 32, 60);
  ctx.fillStyle = '#2A2A33';
  ctx.fillRect(w * 0.22 - 16, h * 0.68 + 78, 12, 50);
  ctx.fillRect(w * 0.22 + 4, h * 0.68 + 78, 12, 50);
  // apple logo sticker
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E8559A';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(w * 0.7, h * 0.66, 64, 58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E8559A';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('with friends', w * 0.7, h * 0.66 + 34);
  ctx.beginPath(); ctx.arc(w * 0.7 - 16, h * 0.66 - 8, 5, 0, Math.PI * 2); ctx.arc(w * 0.7 + 16, h * 0.66 - 8, 5, 0, Math.PI * 2); ctx.fill();
}

// Open spread: essay title and text on the left, text and a photo on the right
function drawSpread(ctx, w, h) {
  ctx.fillStyle = '#F4F1EA';
  ctx.fillRect(0, 0, w, h);
  const gutter = ctx.createLinearGradient(w / 2 - 30, 0, w / 2 + 30, 0);
  gutter.addColorStop(0, 'rgba(0,0,0,0)');
  gutter.addColorStop(0.5, 'rgba(0,0,0,0.18)');
  gutter.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(w / 2 - 30, 0, 60, h);

  ctx.fillStyle = '#1E1E1E';
  ctx.font = '64px Georgia, "Times New Roman", serif';
  ctx.fillText('Left Right', 50, 110);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#555';
  ctx.fillText('Yulei Fu', 52, 145);

  const lines = (x0, y0, y1, width) => {
    ctx.fillStyle = '#9A978F';
    let i = 0;
    for (let y = y0; y < y1; y += 15, i++) {
      const len = width * (i % 7 === 6 ? 0.55 : 0.9 + 0.1 * Math.sin(i * 2.3));
      ctx.fillRect(x0, y, len, 5);
    }
  };
  lines(50, 190, h - 50, w / 4 - 70);
  lines(w / 4 + 10, 40, h - 50, w / 4 - 60);
  lines(w / 2 + 40, 40, h * 0.42, w / 4 - 60);
  lines(w * 0.75 + 10, 40, h * 0.42, w / 4 - 60);

  // photo block on the right page
  const px = w / 2 + 40;
  const py = h * 0.46;
  const pw = w / 2 - 80;
  const ph = h * 0.46;
  const sky = ctx.createLinearGradient(px, py, px + pw, py + ph);
  sky.addColorStop(0, '#6C8FA8');
  sky.addColorStop(1, '#3E5868');
  ctx.fillStyle = sky;
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = '#8E9496';
  ctx.fillRect(px + pw * 0.3, py + ph * 0.15, pw * 0.35, ph * 0.85);
  ctx.fillStyle = '#C7A64A';
  ctx.fillRect(px + pw * 0.42, py + ph * 0.6, pw * 0.1, ph * 0.18);
}

// Pastel sticker sheet
function drawStickers(ctx, w, h) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#C9B8F2');
  bg.addColorStop(1, '#F6C6DE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#E8559A';
  ctx.font = 'bold 58px "Arial Rounded MT Bold", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText('stickers', w / 2, 80);
  ctx.fillText('stickers', w / 2, 80);
  const blobs = [
    [0.3, 0.32, '#7FC7D9'], [0.72, 0.38, '#F2A65A'], [0.28, 0.6, '#F7B8C8'],
    [0.7, 0.66, '#E57B6E'], [0.45, 0.86, '#FFFFFF'], [0.8, 0.88, '#B9E0A5'],
  ];
  blobs.forEach(([x, y, c], i) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(x * w, y * h, 62, 50, i, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x * w, y * h, 54, 42, i, 0, Math.PI * 2); ctx.fill();
  });
}

function slab(w, d, thickness, topTexture, edgeColor) {
  const edge = new THREE.MeshStandardMaterial({ color: edgeColor, roughness: 0.9 });
  const top = new THREE.MeshStandardMaterial({ map: topTexture, roughness: 0.75 });
  // BoxGeometry material order: +x, -x, +y, -y, +z, -z
  return new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), [edge, edge, top, edge, edge, edge]);
}

export default function addMagazines(scene) {
  const pile = new THREE.Group();
  pile.name = 'ix_magazines';
  pile.position.set(FLOOR_EDGE_X, FLOOR_Y, EDGE_Z);
  pile.rotation.y = 0; // local +x points off the edge (room +x)

  const [iw, ih] = ISSUE;

  // open copy: left page flat on the floor, right page hanging over the edge
  const spread = canvasTexture(1024, 680, drawSpread);
  const pageTexture = (offset) => {
    const tex = spread.clone();
    tex.repeat.set(0.5, 1);
    tex.offset.set(offset, 0);
    return tex;
  };
  const left = slab(iw, ih, 0.004, pageTexture(0), '#E9E4D8');
  left.position.set(-iw / 2, 0.002, 0);
  pile.add(left);
  const hinge = new THREE.Group();
  hinge.rotation.z = -DROOP;
  const right = slab(iw, ih, 0.004, pageTexture(0.5), '#E9E4D8');
  right.position.set(iw / 2, 0.002, 0);
  hinge.add(right);
  pile.add(hinge);

  // closed Pipe Dream issue on the floor next to it
  const cover = slab(iw, ih, 0.006, canvasTexture(512, 683, drawPipeDream), '#F1EEE6');
  cover.position.set(-iw * 1.05, 0.0065, -ih * 0.55); // toward the tool chest
  cover.rotation.y = 0.35;
  pile.add(cover);

  // sticker sheet tossed on the cover
  const sheet = slab(0.15 * SCALE, 0.2 * SCALE, 0.0015, canvasTexture(384, 512, drawStickers), '#F3E6F2');
  sheet.position.set(-iw * 0.95, 0.011, -ih * 0.62);
  sheet.rotation.y = -0.25;
  pile.add(sheet);

  scene.add(pile);
  return pile;
}
