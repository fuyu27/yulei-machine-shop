import React, { useEffect, useMemo, useRef, useState } from 'react';
import SKILL_GRAPH from '../data/skills';
import { layoutSkillTree, LEVELS } from './skillGraphLayout';
import './SkillGraph.css';

// Tree sizes in SVG units. Desktop has room for every skill's name around the
// rim; phones draw the tree alone, sized to the screen (no zooming), and the
// readout above it names whatever you tap.
const WIDE = { S: 940, R1: 148, R2: 262, dot: 7, labels: true };
const NARROW = { S: 440, R1: 100, R2: 190, dot: 5.2, labels: false };

// "Robotics & Autonomy" -> "Robotics", for the discipline pills on phones
const short = (name) => name.split(' ')[0];

// Radial skill tree drawn "on paper" inside the Dev Skills, Tools & Core
// Competencies clipboard (ix_toolbench): the center branches to the five
// disciplines, and each discipline to its skills (bigger dot = stronger,
// hollow = not rated). Hover or tap a skill, a discipline or a job/project to
// light up what's connected; click to pin it and read the details underneath.
export default function SkillGraph() {
  const data = SKILL_GRAPH;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 700;
  const size = mobile ? NARROW : WIDE;
  const tree = useMemo(() => layoutSkillTree(data, size), [data, size]);
  const { S, c } = tree;
  const color = useMemo(() => Object.fromEntries(data.disciplines.map((d) => [d.id, d.ink || d.color])), [data]);

  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const focus = hover || selected;
  const detailRef = useRef(null);

  // phones: bring the details into view when something is picked
  useEffect(() => {
    if (mobile && selected) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [mobile, selected]);

  // what lights up for the thing in focus
  const lit = useMemo(() => {
    if (!focus) return null;
    const [type, id] = focus.split(':');
    const set = new Set([focus]);
    if (type === 'skill') {
      const sk = data.skills.find((x) => x.id === id);
      sk.used.forEach((u) => set.add(`item:${u}`));
      set.add(`hub:${sk.d}`);
    } else if (type === 'item') {
      data.skills.filter((x) => x.used.includes(id)).forEach((x) => { set.add(`skill:${x.id}`); set.add(`hub:${x.d}`); });
    } else {
      data.skills.filter((x) => x.d === id).forEach((x) => set.add(`skill:${x.id}`));
    }
    return set;
  }, [focus, data]);
  const dim = (id) => (lit && !lit.has(id) ? ' dim' : '');
  const pick = (id) => (e) => { e?.stopPropagation(); setSelected((cur) => (cur === id ? null : id)); };
  const hoverOn = (id) => (mobile ? {} : { onMouseEnter: () => setHover(id), onMouseLeave: () => setHover(null) });

  // one line naming the thing in focus, above the tree
  const readout = (() => {
    const n = focus && tree.byId[focus];
    if (!n) return { title: mobile ? 'Tap a dot, discipline or project' : 'Hover a dot, discipline or project', sub: '' };
    if (n.type === 'skill') {
      const d = data.disciplines.find((x) => x.id === n.d);
      return { title: n.name, sub: `${n.skill.lv ? `Level ${n.skill.lv} of ${LEVELS}` : 'Not rated'} · ${d.name}`, tint: color[n.d] };
    }
    if (n.type === 'item') {
      const count = data.skills.filter((x) => x.used.includes(n.item.id)).length;
      return { title: n.name, sub: `${count} skills${n.item.when ? ` · ${n.item.when}` : ''}` };
    }
    return { title: n.name, sub: `${data.skills.filter((x) => x.d === n.d).length} skills`, tint: color[n.d] };
  })();

  return (
    <div className="sg">
      <p className="sg-hint">Every skill branches from one of five disciplines. Bigger dots are stronger skills. Pick a project to see what it took.</p>

      <div className="sg-readout" aria-live="polite">
        <strong style={{ color: readout.tint || '#233C67' }}>{readout.title}</strong>
        {readout.sub && <span>{readout.sub}</span>}
      </div>

      <svg className="sg-tree" viewBox={`0 0 ${S} ${S}`} onClick={() => setSelected(null)}>
        {/* branches */}
        <g fill="none">
          {tree.links.map((l) => {
            const on = lit && lit.has(l.target.id) && (l.source.type === 'root' || lit.has(l.source.id));
            return (
              <path
                key={l.id}
                d={l.path}
                stroke={color[l.d]}
                strokeOpacity={on ? 0.9 : lit ? 0.08 : 0.35}
                strokeWidth={on ? 2.2 : l.source.type === 'root' ? 2.4 : 1.3}
              />
            );
          })}
        </g>

        {/* skills on the rim */}
        {tree.skills.map((n) => {
          const { lv } = n.skill;
          return (
            <g key={n.id} className={`sg-node${dim(n.id)}${selected === n.id ? ' sel' : ''}`} onClick={pick(n.id)} {...hoverOn(n.id)}>
              {/* larger invisible target so small dots are easy to tap */}
              <circle cx={n.x} cy={n.y} r={Math.max(n.size + 5, mobile ? 9 : 8)} fill="transparent" />
              {lv ? (
                <circle cx={n.x} cy={n.y} r={n.size} fill={color[n.d]} fillOpacity={0.5 + lv * 0.1} stroke="#fffef8" strokeWidth="1.2" />
              ) : (
                <circle cx={n.x} cy={n.y} r={n.size} fill="#fffef8" stroke={color[n.d]} strokeWidth="1.8" />
              )}
              {n.label && (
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
              )}
            </g>
          );
        })}

        {/* root */}
        <circle cx={c} cy={c} r={mobile ? 7 : 9} fill="#233C67" />

        {/* disciplines: colored pills on the inner ring */}
        {tree.hubs.map((h) => {
          const label = mobile ? short(h.name) : h.name;
          const fs = mobile ? 15 : 14;
          const w = label.length * fs * 0.6 + 20;
          return (
            <g key={h.id} className={`sg-node sg-hub${dim(h.id)}${selected === h.id ? ' sel' : ''}`} onClick={pick(h.id)} {...hoverOn(h.id)}>
              <rect x={h.x - w / 2} y={h.y - fs} width={w} height={fs * 2} rx={fs} fill={color[h.d]} />
              <text x={h.x} y={h.y} textAnchor="middle" dominantBaseline="central" fontSize={fs} className="sg-t-hub">{label}</text>
            </g>
          );
        })}
      </svg>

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

      <div ref={detailRef}>
        {selected && <Detail id={selected} layout={tree} data={data} color={color} onPick={setSelected} />}
      </div>
    </div>
  );
}

function Detail({ id, layout, data, color, onPick }) {
  const n = layout.byId[id];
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
              <button type="button" key={u} onClick={() => onPick(`item:${u}`)}>{layout.byId[`item:${u}`].item.name}</button>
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
