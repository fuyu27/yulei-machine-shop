// Layout for the radial skill tree: a root in the middle branches out to the
// disciplines on an inner ring, and each discipline branches out to its
// skills on the outer ring (strongest first, a gap between disciplines).
// Branches are smooth radial curves. Angles are in radians, 0 = 12 o'clock,
// clockwise.
export const LEVELS = 5;
const GROUP_GAP = 1.5; // gap between disciplines, in skill slots

export const skillRadius = (lv, base) => (lv ? base * (0.55 + lv * 0.17) : base * 0.6);

// S: the square's size in SVG units. R1: discipline ring. R2: skill ring.
// dot: skill dot size at level ~2.6. labels: draw skill names around the rim.
export function layoutSkillTree(data, { S, R1, R2, dot, labels }) {
  const c = S / 2;
  const groups = data.disciplines.map((d) => ({
    d,
    skills: data.skills
      .filter((s) => s.d === d.id)
      .sort((a, b) => (b.lv || 0) - (a.lv || 0) || a.name.localeCompare(b.name)),
  })).filter((g) => g.skills.length);
  const slots = groups.reduce((n, g) => n + g.skills.length, 0) + GROUP_GAP * groups.length;
  const step = (2 * Math.PI) / slots;

  const root = { id: 'root', type: 'root', a: 0, r: 0, x: c, y: c };
  const byId = { root };
  const hubs = [];
  const skills = [];
  const links = [];
  let a = 0;
  groups.forEach((g) => {
    a += (GROUP_GAP / 2) * step;
    const first = a + step / 2;
    const kids = g.skills.map((s) => {
      const mid = a + step / 2;
      a += step;
      const [x, y] = polar(c, c, R2, mid);
      const n = { id: `skill:${s.id}`, type: 'skill', d: s.d, name: s.name, skill: s, a: mid, r: R2, x, y, size: skillRadius(s.lv, dot) };
      if (labels) {
        // radial label just outside the dot, flipped on the left half so it
        // never reads upside down
        const flip = mid > Math.PI;
        const deg = (mid * 180) / Math.PI - 90;
        const [lx, ly] = polar(c, c, R2 + n.size + 6, mid);
        n.label = { x: lx, y: ly, rot: flip ? deg + 180 : deg, anchor: flip ? 'end' : 'start' };
      }
      skills.push(n);
      byId[n.id] = n;
      return n;
    });
    a += (GROUP_GAP / 2) * step;
    const ha = (first + kids[kids.length - 1].a) / 2;
    const [x, y] = polar(c, c, R1, ha);
    const hub = { id: `hub:${g.d.id}`, type: 'hub', d: g.d.id, name: g.d.name, a: ha, r: R1, x, y };
    hubs.push(hub);
    byId[hub.id] = hub;
    links.push({ id: `root-${hub.id}`, source: root, target: hub, d: hub.d, path: radialLink(c, root, hub) });
    kids.forEach((k) => links.push({ id: `${hub.id}-${k.id}`, source: hub, target: k, d: hub.d, path: radialLink(c, hub, k) }));
  });
  data.items.forEach((it) => {
    byId[`item:${it.id}`] = { id: `item:${it.id}`, type: 'item', name: it.name, item: it };
  });

  return { S, c, root, hubs, skills, links, byId };
}

export function polar(cx, cy, r, a) {
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

// A smooth branch from one node to another, bending through the radius
// halfway between them (like d3.linkRadial).
function radialLink(c, s, t) {
  const m = (s.r + t.r) / 2;
  const [x1, y1] = polar(c, c, m, s.r === 0 ? t.a : s.a);
  const [x2, y2] = polar(c, c, m, t.a);
  return `M${s.x} ${s.y}C${x1} ${y1} ${x2} ${y2} ${t.x} ${t.y}`;
}
