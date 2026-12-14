import {
  forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY,
} from 'd3-force';

// Deterministic force layout for the skill graph. Disciplines are pinned hubs on an
// ellipse, skills cluster around their hub, and jobs/projects float in the middle,
// pulled toward the skills they used.
export const skillRadius = (lv) => (lv ? 5 + lv * 2.4 : 6);
export const itemWidth = (name, k = 1) => Math.max(name.length * 7.9 * k + 24, 70);

// k scales the text-width estimates when labels are drawn larger than 10.5px.
export function layoutSkillGraph(data, W, H, k = 1) {
  const nodes = [];
  const byId = {};
  const links = [];
  const cx = W / 2;
  const cy = H / 2;
  const rx = W * 0.36;
  const ry = H * 0.34;

  data.disciplines.forEach((d, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / data.disciplines.length;
    const x = cx + rx * Math.cos(a);
    const y = cy + ry * Math.sin(a);
    const n = { id: `hub:${d.id}`, type: 'hub', d: d.id, name: d.name, r: 22, x, y, fx: x, fy: y };
    nodes.push(n);
    byId[n.id] = n;
  });
  data.items.forEach((it, i) => {
    const a = (i * 2 * Math.PI) / data.items.length;
    const n = { id: `item:${it.id}`, type: 'item', name: it.name, item: it, r: 34, x: cx + 120 * Math.cos(a), y: cy + 90 * Math.sin(a) };
    nodes.push(n);
    byId[n.id] = n;
  });
  data.skills.forEach((s, i) => {
    const h = byId[`hub:${s.d}`];
    const a = i * 2.4;
    const n = {
      id: `skill:${s.id}`, type: 'skill', d: s.d, name: s.name, skill: s, r: skillRadius(s.lv),
      x: h.x + 40 * Math.cos(a), y: h.y + 40 * Math.sin(a), hx: h.x, hy: h.y,
    };
    nodes.push(n);
    byId[n.id] = n;
    links.push({ source: n, target: h, kind: 'hub' });
    s.used.forEach((u) => {
      if (byId[`item:${u}`]) links.push({ source: n, target: byId[`item:${u}`], kind: 'use' });
    });
  });

  const sim = forceSimulation(nodes)
    .force('link', forceLink(links)
      .distance((l) => (l.kind === 'hub' ? 70 + l.source.r * 3 : 150))
      .strength((l) => (l.kind === 'hub' ? 0.35 : 0.035)))
    .force('charge', forceManyBody().strength((n) => (n.type === 'item' ? -600 : -60)))
    .force('collide', forceCollide((n) => {
      if (n.type === 'item') return 26 + n.name.length * 4 * k;
      if (n.type === 'hub') return 46;
      return n.r + 6 + n.name.length * 2.6 * k;
    }).iterations(3))
    .force('x', forceX((n) => (n.type === 'skill' ? n.hx : cx)).strength((n) => (n.type === 'skill' ? 0.06 : 0.02)))
    .force('y', forceY((n) => (n.type === 'skill' ? n.hy : cy)).strength((n) => (n.type === 'skill' ? 0.06 : 0.02)))
    .stop();

  for (let t = 0; t < 600; t++) {
    sim.tick();
    nodes.forEach((n) => {
      const p = n.type === 'item' ? 70 : 40;
      n.x = Math.max(p, Math.min(W - p, n.x));
      n.y = Math.max(30, Math.min(H - 30, n.y));
    });
  }
  placeLabels(nodes, W, k);
  return { nodes, links, byId };
}

// Greedy label placement: try right, left, below, above (then nudged sides) and keep
// the first spot that does not overlap a node, a pill, or an earlier label.
function placeLabels(nodes, W, k) {
  const boxes = [];
  const hit = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  nodes.forEach((n) => {
    if (n.type === 'item') {
      const w = itemWidth(n.name, k);
      boxes.push({ x: n.x - w / 2, y: n.y - 13, w, h: 26 });
    } else {
      boxes.push({ x: n.x - n.r, y: n.y - n.r, w: 2 * n.r, h: 2 * n.r });
    }
    if (n.type === 'hub') boxes.push({ x: n.x - n.name.length * 4.9 * k, y: n.y + n.r + 4, w: n.name.length * 9.8 * k, h: 16 * k });
  });
  nodes
    .filter((n) => n.type === 'skill')
    .sort((a, b) => b.skill.lv - a.skill.lv)
    .forEach((n) => {
      const tw = n.name.length * (n.skill.lv >= 4 ? 6.7 : 6.2) * k;
      const th = 13 * k;
      const { r } = n;
      const c = [
        { x: n.x + r + 4, y: n.y - th / 2, a: 'start', tx: n.x + r + 4 },
        { x: n.x - r - 4 - tw, y: n.y - th / 2, a: 'end', tx: n.x - r - 4 },
        { x: n.x - tw / 2, y: n.y + r + 2, a: 'middle', tx: n.x },
        { x: n.x - tw / 2, y: n.y - r - 2 - th, a: 'middle', tx: n.x },
        { x: n.x + r + 4, y: n.y - th / 2 + 12, a: 'start', tx: n.x + r + 4 },
        { x: n.x - r - 4 - tw, y: n.y - th / 2 + 12, a: 'end', tx: n.x - r - 4 },
        { x: n.x + r + 4, y: n.y - th / 2 - 12, a: 'start', tx: n.x + r + 4 },
        { x: n.x - r - 4 - tw, y: n.y - th / 2 - 12, a: 'end', tx: n.x - r - 4 },
      ];
      if (n.x > W * 0.62) [c[0], c[1]] = [c[1], c[0]];
      const pick = c.find((p) => p.x > 4 && p.x + tw < W - 4 && !hit({ x: p.x, y: p.y, w: tw, h: th })) || c[0];
      boxes.push({ x: pick.x, y: pick.y, w: tw, h: th });
      n.lx = pick.tx;
      n.ly = pick.y + th - 2.6 * k;
      n.la = pick.a;
    });
}
