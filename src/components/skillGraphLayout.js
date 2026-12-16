// Layout for the radial skill tree: a root in the middle branches out to the
// disciplines (inner ring), each discipline to its groups (middle ring), and
// each group to its skills (outer ring, strongest first). Branches are smooth
// radial curves. Angles are in radians, 0 = 12 o'clock, clockwise.
export const LEVELS = 5;
const DISC_GAP = 1.4; // gap between disciplines, in skill slots
const GROUP_GAP = 0.5; // gap between groups within a discipline

export const skillRadius = (lv, base) => (lv ? base * (0.55 + lv * 0.17) : base * 0.6);

// The skills of each discipline, grouped and ordered as the tree shows them.
export function groupSkills(data) {
  return data.disciplines.map((d) => ({
    d,
    groups: d.groups.map(([gid, name, short]) => ({
      id: gid,
      name,
      short: short || name,
      skills: data.skills
        .filter((s) => s.d === d.id && s.g === gid)
        .sort((a, b) => (b.lv || 0) - (a.lv || 0) || a.name.localeCompare(b.name)),
    })).filter((g) => g.skills.length),
  })).filter((x) => x.groups.length);
}

// S: the square's size in SVG units. R1/R2/R3: discipline, group and skill
// rings. dot: skill dot size at level ~2.6.
export function layoutSkillTree(data, { S, R1, R2, R3, dot }) {
  const c = S / 2;
  const discs = groupSkills(data);
  const nGroups = discs.reduce((n, x) => n + x.groups.length, 0);
  const nSkills = data.skills.length;
  const slots = nSkills + DISC_GAP * discs.length + GROUP_GAP * (nGroups - discs.length);
  const step = (2 * Math.PI) / slots;

  const root = { id: 'root', type: 'root', a: 0, r: 0, x: c, y: c };
  const byId = { root };
  const hubs = [];
  const groups = [];
  const skills = [];
  const links = [];
  const node = (n) => { byId[n.id] = n; return n; };
  let a = 0;
  discs.forEach(({ d, groups: gs }) => {
    a += (DISC_GAP / 2) * step;
    const discStart = a;
    const groupNodes = gs.map((g, gi) => {
      if (gi) a += GROUP_GAP * step;
      const kids = g.skills.map((s) => {
        const mid = a + step / 2;
        a += step;
        const [x, y] = polar(c, c, R3, mid);
        const n = node({ id: `skill:${s.id}`, type: 'skill', d: s.d, g: g.id, name: s.name, skill: s, a: mid, r: R3, x, y, size: skillRadius(s.lv, dot) });
        // radial label just outside the dot, flipped on the left half so it
        // never reads upside down
        const flip = mid > Math.PI;
        const deg = (mid * 180) / Math.PI - 90;
        const [lx, ly] = polar(c, c, R3 + n.size + 6, mid);
        n.label = { x: lx, y: ly, rot: flip ? deg + 180 : deg, anchor: flip ? 'end' : 'start' };
        skills.push(n);
        return n;
      });
      const ga = (kids[0].a + kids[kids.length - 1].a) / 2;
      const [x, y] = polar(c, c, R2, ga);
      const gn = node({ id: `group:${d.id}.${g.id}`, type: 'group', d: d.id, name: g.name, short: g.short, a: ga, r: R2, x, y, kids });
      groups.push(gn);
      return gn;
    });
    const ha = (discStart + a) / 2;
    const discEnd = a;
    a += (DISC_GAP / 2) * step;
    const [x, y] = polar(c, c, R1, ha);
    // a0/a1: the arc of the rim this discipline's skills cover
    const hub = node({ id: `hub:${d.id}`, type: 'hub', d: d.id, name: d.name, a: ha, a0: discStart, a1: discEnd, r: R1, x, y });
    hubs.push(hub);
    links.push({ id: `root-${hub.id}`, source: root, target: hub, d: d.id, path: radialLink(c, root, hub) });
    groupNodes.forEach((gn) => {
      links.push({ id: `${hub.id}-${gn.id}`, source: hub, target: gn, d: d.id, path: radialLink(c, hub, gn) });
      gn.kids.forEach((k) => links.push({ id: `${gn.id}-${k.id}`, source: gn, target: k, d: d.id, path: radialLink(c, gn, k) }));
    });
  });
  data.items.forEach((it) => node({ id: `item:${it.id}`, type: 'item', name: it.name, item: it }));

  return { S, c, root, hubs, groups, skills, links, byId };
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
