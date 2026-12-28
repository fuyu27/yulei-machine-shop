// Paints an acacia plank on a 2D canvas: warm honey brown with darker,
// wavy grain. For the placards in the room (Placard.js).
export const ACACIA = { base: '#9A5F33', edge: '#6E3F20' };

export default function paintAcacia(ctx, x, y, w, h, seed = 1) {
  let s = (seed * 7919) % 2147483647;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = ACACIA.base;
  ctx.fillRect(x, y, w, h);

  const phase = rand() * 6;
  const wave = (t) => Math.sin(t * 5 + phase) * 0.05 + Math.sin(t * 11 + phase * 2) * 0.02;
  const strand = (at, thick, color, alpha) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = thick * h;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const py = y + (at + wave(t) * (0.6 + at)) * h;
      if (i) ctx.lineTo(x + t * w, py);
      else ctx.moveTo(x, py);
    }
    ctx.stroke();
  };
  // broad light and dark bands (acacia's streaky heartwood), then fine grain
  for (let i = 0; i < 9; i++) strand(rand() * 1.1 - 0.05, 0.05 + rand() * 0.1, rand() < 0.5 ? '#6B3A1C' : '#BE8049', 0.3);
  for (let i = 0; i < 46; i++) strand(rand() * 1.1 - 0.05, 0.004 + rand() * 0.008, rand() < 0.75 ? '#54290F' : '#D29A62', 0.2 + rand() * 0.2);
  ctx.restore();
}
