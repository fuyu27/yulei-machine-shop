import React, { useEffect, useMemo, useRef, useState } from 'react';
import SKILL_GRAPH from '../data/skills';
import { layoutSkillTree, groupSkills, polar, LEVELS } from './skillGraphLayout';
import './SkillGraph.css';

// Desktop tree size in SVG units: discipline, group and skill rings, with
// every skill's name around the rim.
const TREE = { S: 1200, R1: 100, R2: 315, R3: 380, dot: 7 };
// Phone wheel: the same tree, small, with the disciplines named around the rim
// and the groups along their branches, instead of every skill.
const WHEEL = { S: 360, R1: 28, R2: 116, R3: 140, dot: 4.4 };

// Skill graph on the Dev Skills, Tools & Core Competencies clipboard
// (ix_toolbench). Every skill branches from a discipline and a group within
// it; bigger dots are stronger skills. Hover or tap a skill, group,
// discipline or job/project to light up what's connected; click to pin it
// and read the details underneath.
//   Desktop: a radial tree (center -> disciplines -> groups -> skills).
//   Phones: the same tree as a small wheel on top (tap a discipline or a dot),
//   then as an indented, labeled list that scrolls normally.
export default function SkillGraph() {
  const data = SKILL_GRAPH;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 700;
  const color = useMemo(() => Object.fromEntries(data.disciplines.map((d) => [d.id, d.ink || d.color])), [data]);

  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const focus = hover || selected;
  const detailRef = useRef(null);
  // phones: which disciplines are open in the list
  const [open, setOpen] = useState(() => new Set());

  // what lights up for the thing in focus
  const lit = useMemo(() => {
    if (!focus) return null;
    const [type, id] = focus.split(':');
    const set = new Set([focus]);
    const add = (x) => { set.add(`skill:${x.id}`); set.add(`hub:${x.d}`); set.add(`group:${x.d}.${x.g}`); };
    if (type === 'skill') {
      const sk = data.skills.find((x) => x.id === id);
      add(sk);
      sk.used.forEach((u) => set.add(`item:${u}`));
    } else if (type === 'item') {
      data.skills.filter((x) => x.used.includes(id)).forEach(add);
    } else if (type === 'group') {
      const [d, g] = id.split('.');
      data.skills.filter((x) => x.d === d && x.g === g).forEach(add);
    } else {
      data.skills.filter((x) => x.d === id).forEach(add);
    }
    return set;
  }, [focus, data]);
  const dim = (id) => (lit && !lit.has(id) ? ' dim' : '');
  const pick = (id) => (e) => { e?.stopPropagation(); setSelected((cur) => (cur === id ? null : id)); };
  const hoverOn = (id) => (mobile ? {} : { onMouseEnter: () => setHover(id), onMouseLeave: () => setHover(null) });

  const pills = (
    <div className="sg-items">
      {data.items.map((it) => {
        const id = `item:${it.id}`;
        return (
          <button type="button" key={it.id} className={`sg-pill${dim(id)}${selected === id ? ' sel' : ''}`} onClick={pick(id)} {...hoverOn(id)}>
            {it.name}
          </button>
        );
      })}
    </div>
  );
  const detail = selected && !selected.startsWith('group:') && (
    <div ref={detailRef}>
      <Detail id={selected} data={data} color={color} onPick={setSelected} />
    </div>
  );
  const ctx = { data, color, lit, dim, pick, hoverOn, selected, setSelected };

  // Left/right arrow keys (and the ‹ › buttons) step to the previous/next
  // thing of the same kind, in the order the tree shows them: skill to skill
  // around the rim, group to group, discipline to discipline, project to
  // project. With nothing picked, they start on the skills. The tree is laid
  // out clockwise, so on its lower half the next node is to the LEFT; there
  // the step is flipped so ← always moves left on screen and → moves right.
  const order = useMemo(() => {
    const t = layoutSkillTree(data, TREE);
    const lower = new Set([...t.skills, ...t.groups, ...t.hubs].filter((n) => n.y > t.c + 1).map((n) => n.id));
    return {
      lower,
      skill: t.skills.map((n) => n.id),
      group: t.groups.map((n) => n.id),
      hub: t.hubs.map((n) => n.id),
      item: data.items.map((it) => `item:${it.id}`),
    };
  }, [data]);
  const step = (delta) => {
    setHover(null);
    setSelected((cur) => {
      const list = order[cur ? cur.split(':')[0] : 'skill'];
      const dir = cur && order.lower.has(cur) ? -delta : delta;
      const i = cur ? list.indexOf(cur) : dir > 0 ? -1 : 0;
      return list[(i + dir + list.length) % list.length];
    });
  };
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight') stepRef.current(1);
      else if (e.key === 'ArrowLeft') stepRef.current(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // phones: picking a project opens the disciplines it used; picking a skill
  // or discipline on the wheel opens its discipline
  useEffect(() => {
    if (!mobile || !selected) return;
    const [type, id] = selected.split(':');
    if (type === 'item') setOpen(new Set(data.skills.filter((s) => s.used.includes(id)).map((s) => s.d)));
    else if (type === 'skill') { const sk = data.skills.find((x) => x.id === id); setOpen((o) => new Set(o).add(sk.d)); }
    else if (type === 'hub') setOpen((o) => new Set(o).add(id));
  }, [mobile, selected, data]);

  if (mobile) {
    const showList = (d) => {
      setOpen((o) => new Set(o).add(d));
      setSelected(`hub:${d}`);
      requestAnimationFrame(() => document.getElementById(`sgm-${d}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    };
    return (
      <div className="sg">
        <SkillWheel {...ctx} onDisc={showList} />
        <Readout focus={selected} data={data} color={color} onStep={step} mobile />
        <p className="sg-label">Pick a project to see what it took</p>
        {pills}
        {selected?.startsWith('item:') && detail}
        <SkillList {...ctx} open={open} setOpen={setOpen} />
      </div>
    );
  }
  return (
    <div className="sg">
      <p className="sg-hint">Every skill branches from a discipline and a group within it. Bigger dots are stronger skills. Pick a project to see what it took, or use ← → to step through.</p>
      <Readout focus={focus} data={data} color={color} onStep={step} />
      <RadialTree {...ctx} />
      {pills}
      {detail}
      <Legend />
    </div>
  );
}

// One line naming the thing in focus, above the tree.
function Readout({ focus, data, color, onStep, mobile }) {
  let title = mobile ? 'Tap a discipline, group or dot' : 'Hover a skill, group, discipline or project';
  let sub = '';
  let tint = '#233C67';
  if (focus) {
    const [type, id] = focus.split(':');
    if (type === 'skill') {
      const s = data.skills.find((x) => x.id === id);
      const d = data.disciplines.find((x) => x.id === s.d);
      const g = d.groups.find(([gid]) => gid === s.g)[1];
      title = s.name;
      sub = `${s.lv ? `Level ${s.lv} of ${LEVELS}` : 'Not rated'} · ${d.name} › ${g}`;
      tint = color[s.d];
    } else if (type === 'item') {
      const it = data.items.find((x) => x.id === id);
      title = it.name;
      sub = `${it.sub} · ${data.skills.filter((x) => x.used.includes(id)).length} skills`;
    } else if (type === 'group') {
      const [did, gid] = id.split('.');
      const d = data.disciplines.find((x) => x.id === did);
      title = d.groups.find(([g]) => g === gid)[1];
      sub = `${d.name} · ${data.skills.filter((x) => x.d === did && x.g === gid).length} skills`;
      tint = color[did];
    } else {
      const d = data.disciplines.find((x) => x.id === id);
      title = d.name;
      sub = `${d.groups.length} groups · ${data.skills.filter((x) => x.d === id).length} skills`;
      tint = color[id];
    }
  }
  return (
    <div className="sg-readout-row">
      <button type="button" className="sg-step" aria-label="Previous" onClick={() => onStep(-1)}>‹</button>
      <div className="sg-readout" aria-live="polite">
        <strong style={{ color: tint }}>{title}</strong>
        {sub && <span>{sub}</span>}
      </div>
      <button type="button" className="sg-step" aria-label="Next" onClick={() => onStep(1)}>›</button>
    </div>
  );
}

function Legend() {
  return (
    <div className="sg-legend">
      Dot size = skill level
      {[1, 3, 5].map((lv) => {
        const r = TREE.dot * (0.55 + lv * 0.17);
        return <span key={lv}><i style={{ width: r * 2, height: r * 2 }} />{lv}</span>;
      })}
    </div>
  );
}

function RadialTree({ data, color, lit, dim, pick, hoverOn, selected, setSelected }) {
  const tree = useMemo(() => layoutSkillTree(data, TREE), [data]);
  const { S, c } = tree;
  return (
    <svg className="sg-tree" viewBox={`0 0 ${S} ${S}`} onClick={() => setSelected(null)}>
      <g fill="none">
        {tree.links.map((l) => {
          const on = lit && lit.has(l.target.id) && (l.source.type === 'root' || lit.has(l.source.id));
          const base = l.source.type === 'root' ? 2.6 : l.source.type === 'hub' ? 1.8 : 1.2;
          return (
            <path key={l.id} d={l.path} stroke={color[l.d]} strokeOpacity={on ? 0.9 : lit ? 0.08 : 0.4} strokeWidth={on ? base + 0.8 : base} />
          );
        })}
      </g>

      {tree.skills.map((n) => {
        const { lv } = n.skill;
        return (
          <g key={n.id} className={`sg-node${dim(n.id)}${selected === n.id ? ' sel' : ''}`} onClick={pick(n.id)} {...hoverOn(n.id)}>
            <circle cx={n.x} cy={n.y} r={n.size + 5} fill="transparent" />
            {lv ? (
              <circle cx={n.x} cy={n.y} r={n.size} fill={color[n.d]} fillOpacity={0.5 + lv * 0.1} stroke="#fffef8" strokeWidth="1.2" />
            ) : (
              <circle cx={n.x} cy={n.y} r={n.size} fill="#fffef8" stroke={color[n.d]} strokeWidth="1.8" />
            )}
            <text
              x={n.label.x}
              y={n.label.y}
              transform={`rotate(${n.label.rot} ${n.label.x} ${n.label.y})`}
              textAnchor={n.label.anchor}
              dominantBaseline="central"
              className={`sg-t-skill${lv >= 4 ? ' strong' : ''}`}
            >
              {n.name}
            </text>
          </g>
        );
      })}

      {/* groups: a ring dot, named along the branch toward the center */}
      {tree.groups.map((g) => {
        const flip = g.a > Math.PI;
        const deg = (g.a * 180) / Math.PI - 90;
        const [x, y] = polar(c, c, g.r - 9, g.a);
        return (
          <g key={g.id} className={`sg-node sg-group${dim(g.id)}${selected === g.id ? ' sel' : ''}`} onClick={pick(g.id)} {...hoverOn(g.id)}>
            <circle cx={g.x} cy={g.y} r="4.5" fill="#fffef8" stroke={color[g.d]} strokeWidth="2" />
            <text
              x={x}
              y={y}
              transform={`rotate(${flip ? deg + 180 : deg} ${x} ${y})`}
              textAnchor={flip ? 'start' : 'end'}
              dominantBaseline="central"
              className="sg-t-group"
              fill={color[g.d]}
            >
              {g.name}
            </text>
          </g>
        );
      })}

      <circle cx={c} cy={c} r="9" fill="#233C67" />

      {tree.hubs.map((h) => {
        const fs = 13;
        const w = h.name.length * fs * 0.6 + 20;
        return (
          <g key={h.id} className={`sg-node sg-hub${dim(h.id)}${selected === h.id ? ' sel' : ''}`} onClick={pick(h.id)} {...hoverOn(h.id)}>
            <rect x={h.x - w / 2} y={h.y - fs} width={w} height={fs * 2} rx={fs} fill={color[h.d]} />
            <text x={h.x} y={h.y} textAnchor="middle" dominantBaseline="central" fontSize={fs} className="sg-t-hub">{h.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

// Phones: the tree drawn small. Disciplines are named around the rim; tapping
// one opens it in the list below. Tapping a dot picks that skill.
function SkillWheel({ data, color, lit, dim, pick, selected, setSelected, onDisc }) {
  const tree = useMemo(() => layoutSkillTree(data, WHEEL), [data]);
  const { S, c } = tree;
  const RIM = WHEEL.R3 + 16;
  const FS = 11;
  return (
    <svg className="sg-wheel" viewBox={`0 0 ${S} ${S}`} onClick={() => setSelected(null)}>
      <g fill="none">
        {tree.links.map((l) => {
          const on = lit && lit.has(l.target.id) && (l.source.type === 'root' || lit.has(l.source.id));
          const base = l.source.type === 'root' ? 2 : l.source.type === 'hub' ? 1.4 : 0.9;
          return <path key={l.id} d={l.path} stroke={color[l.d]} strokeOpacity={on ? 0.9 : lit ? 0.1 : 0.45} strokeWidth={on ? base + 0.6 : base} />;
        })}
      </g>

      {tree.hubs.map((h) => {
        // the discipline's arc around the rim, with its name along it; on the
        // bottom half the path runs the other way so the name reads upright
        const pad = 0.02;
        const a0 = h.a0 + pad;
        const a1 = h.a1 - pad;
        const bottom = h.a > Math.PI / 2 && h.a < (3 * Math.PI) / 2;
        const arc = (r, from, to) => {
          const [x0, y0] = polar(c, c, r, from);
          const [x1, y1] = polar(c, c, r, to);
          const large = Math.abs(to - from) > Math.PI ? 1 : 0;
          return `M${x0} ${y0}A${r} ${r} 0 ${large} ${to > from ? 1 : 0} ${x1} ${y1}`;
        };
        const textR = bottom ? RIM + FS * 0.75 : RIM;
        const pathId = `sgw-${h.d}`;
        return (
          <g key={h.id} className={`sg-node${dim(h.id)}${selected === h.id ? ' sel' : ''}`} onClick={(e) => { e.stopPropagation(); onDisc(h.d); }}>
            <path d={arc(RIM - 6, a0, a1)} fill="none" stroke={color[h.d]} strokeWidth="3" strokeLinecap="round" />
            <path id={pathId} d={bottom ? arc(textR, a1 + 0.3, a0 - 0.3) : arc(textR, a0 - 0.3, a1 + 0.3)} fill="none" />
            <path d={arc(RIM + 2, a0, a1)} fill="none" stroke="transparent" strokeWidth="26" />
            <text className="sg-t-rim" fill={color[h.d]} fontSize={FS}>
              <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">{h.name}</textPath>
            </text>
            <circle cx={h.x} cy={h.y} r="7" fill={color[h.d]} stroke="#fffef8" strokeWidth="2" />
          </g>
        );
      })}

      {/* groups: named along the branch toward the center, like the desktop tree */}
      {tree.groups.map((g) => {
        const flip = g.a > Math.PI;
        const deg = (g.a * 180) / Math.PI - 90;
        const [x, y] = polar(c, c, g.r - 6, g.a);
        return (
          <g key={g.id} className={`sg-node sg-group${dim(g.id)}${selected === g.id ? ' sel' : ''}`} onClick={pick(g.id)}>
            <text
              x={x}
              y={y}
              transform={`rotate(${flip ? deg + 180 : deg} ${x} ${y})`}
              textAnchor={flip ? 'start' : 'end'}
              dominantBaseline="central"
              className="sg-t-wgroup"
              fill={color[g.d]}
            >
              {g.short}
            </text>
            <circle cx={g.x} cy={g.y} r="8" fill="transparent" />
            <circle cx={g.x} cy={g.y} r="3" fill="#fffef8" stroke={color[g.d]} strokeWidth="1.5" />
          </g>
        );
      })}

      {tree.skills.map((n) => {
        const { lv } = n.skill;
        return (
          <g key={n.id} className={`sg-node${dim(n.id)}${selected === n.id ? ' sel' : ''}`} onClick={pick(n.id)}>
            <circle cx={n.x} cy={n.y} r="9" fill="transparent" />
            {lv ? (
              <circle cx={n.x} cy={n.y} r={n.size} fill={color[n.d]} fillOpacity={0.5 + lv * 0.1} stroke="#fffef8" strokeWidth="0.8" />
            ) : (
              <circle cx={n.x} cy={n.y} r={n.size} fill="#fffef8" stroke={color[n.d]} strokeWidth="1.3" />
            )}
            {selected === n.id && <circle cx={n.x} cy={n.y} r={n.size + 3.5} fill="none" stroke="#233C67" strokeWidth="1.5" />}
          </g>
        );
      })}

      <circle cx={c} cy={c} r="13" fill="#233C67" />
      <text x={c} y={c} textAnchor="middle" dominantBaseline="central" className="sg-t-core">{data.skills.length}</text>
    </svg>
  );
}

// Phones: the tree as an indented list. Disciplines open and close; picking a
// project opens the disciplines it used. Tapping a skill shows where it was
// used, right under it.
function SkillList({ data, color, dim, pick, selected, setSelected, open, setOpen }) {
  const discs = useMemo(() => groupSkills(data), [data]);

  const toggle = (id) => setOpen((o) => {
    const n = new Set(o);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  const item = (u) => data.items.find((x) => x.id === u);

  return (
    <div className="sgm">
      <p className="sg-label">Skills by discipline</p>
      {discs.map(({ d, groups }) => {
        const isOpen = open.has(d.id);
        const count = groups.reduce((n, g) => n + g.skills.length, 0);
        return (
          <div key={d.id} id={`sgm-${d.id}`} className={`sgm-disc${dim(`hub:${d.id}`)}`} style={{ '--c': color[d.id] }}>
            <button type="button" className="sgm-disc-head" aria-expanded={isOpen} onClick={() => toggle(d.id)}>
              <i />
              <span className="sgm-disc-name">{d.name}</span>
              <span className="sgm-count">{count}</span>
              <span className="sgm-caret">{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && groups.map((g) => (
              <div key={g.id} className={`sgm-group${dim(`group:${d.id}.${g.id}`)}`}>
                <div className="sgm-group-name">{g.name}</div>
                <ul>
                  {g.skills.map((s) => {
                    const id = `skill:${s.id}`;
                    const on = selected === id;
                    const r = 3 + (s.lv || 1) * 1.3;
                    return (
                      <li key={s.id} className={`sgm-skill${dim(id)}${on ? ' sel' : ''}`}>
                        <button type="button" onClick={pick(id)}>
                          <span className="sgm-dot"><i style={{ width: r * 2, height: r * 2 }} /></span>
                          <span className="sgm-name">{s.name}</span>
                          <span className="sgm-lv" aria-label={s.lv ? `Level ${s.lv} of ${LEVELS}` : 'Not rated'}>
                            {Array.from({ length: LEVELS }, (_, i) => <b key={i} className={i < (s.lv || 0) ? 'on' : ''} />)}
                          </span>
                        </button>
                        {on && (
                          <div className="sgm-used">
                            {s.used.length
                              ? s.used.map((u) => (
                                <button type="button" key={u} onClick={() => setSelected(`item:${u}`)}>{item(u).name}</button>
                              ))
                              : <span>From coursework and self-study</span>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Detail({ id, data, color, onPick }) {
  const [type, key] = id.split(':');
  const n = type === 'item'
    ? { type, item: data.items.find((x) => x.id === key) }
    : type === 'skill'
      ? { type, skill: data.skills.find((x) => x.id === key) }
      : { type, d: key, name: data.disciplines.find((x) => x.id === key).name };
  if (n.type === 'item') {
    const used = data.skills.filter((s) => s.used.includes(n.item.id)).sort((a, b) => b.lv - a.lv);
    return (
      <div className="sg-detail">
        <h4>{n.item.name} <span>{n.item.sub}{n.item.when ? ` · ${n.item.when}` : ''}</span></h4>
        <div className="sg-tags">
          {used.map((s) => (
            <button type="button" key={s.id} style={{ borderColor: color[s.d] }} onClick={() => onPick(`skill:${s.id}`)}>{s.name}</button>
          ))}
        </div>
      </div>
    );
  }
  if (n.type === 'skill') {
    const s = n.skill;
    const d = data.disciplines.find((x) => x.id === s.d);
    return (
      <div className="sg-detail">
        <h4>{s.name} <span style={{ color: color[s.d] }}>{d.name}</span> <span>Level {s.lv || 'n/a'} of 5</span></h4>
        <div className="sg-tags">
          {s.used.length
            ? s.used.map((u) => (
              <button type="button" key={u} onClick={() => onPick(`item:${u}`)}>{data.items.find((x) => x.id === u).name}</button>
            ))
            : <span className="sg-note">From coursework and self-study</span>}
        </div>
      </div>
    );
  }
  const list = data.skills.filter((s) => s.d === n.d).sort((a, b) => b.lv - a.lv);
  return (
    <div className="sg-detail">
      <h4 style={{ color: color[n.d] }}>{n.name} <span>{list.length} skills</span></h4>
      <div className="sg-tags">
        {list.map((s) => <button type="button" key={s.id} onClick={() => onPick(`skill:${s.id}`)}>{s.name}</button>)}
      </div>
    </div>
  );
}
