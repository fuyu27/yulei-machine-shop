import React, { useEffect, useMemo, useRef, useState } from 'react';
import SKILL_GRAPH from '../data/skills';
import { layoutSkillGraph, itemWidth } from './skillGraphLayout';
import './SkillGraph.css';

// Text is drawn K times larger than the layout's base size so it stays readable
// once the graph is scaled down to fit on the clipboard paper.
const K = 1.25;
const LANDSCAPE = [1200, 840];
const PORTRAIT = [620, 1040];
const ZOOM = 2.2; // phone zoom level before the reader taps to see the whole graph

// Skill graph drawn "on paper" inside the Dev Skills, Tools & Core Competencies
// clipboard (ix_toolbench). Hover traces connections; click a job, project or skill
// to pin it and read details underneath.
export default function SkillGraph() {
  const data = SKILL_GRAPH;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 700;
  const [W, H] = mobile ? PORTRAIT : LANDSCAPE;
  const full = { x: -10, y: -10, w: W + 20, h: H + 20 };
  const layout = useMemo(() => layoutSkillGraph(data, W, H, K), [data, W, H]);
  const color = useMemo(() => Object.fromEntries(data.disciplines.map((d) => [d.id, d.ink || d.color])), [data]);
  const adj = useMemo(() => {
    const a = {};
    layout.links.forEach((l) => {
      (a[l.source.id] ||= []).push(l.target.id);
      (a[l.target.id] ||= []).push(l.source.id);
    });
    return a;
  }, [layout]);

  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [off, setOff] = useState({});
  const focus = selected || hover;

  // Phones: the graph fills the clipboard, starts zoomed in, and a tap on empty
  // paper zooms all the way out (tap again to zoom back in where you tapped).
  // Drag pans while zoomed in.
  const svgRef = useRef(null);
  const zoomedBox = (cx, cy) => {
    const w = full.w / ZOOM;
    const h = full.h / ZOOM;
    return {
      x: Math.max(full.x, Math.min(full.x + full.w - w, cx - w / 2)),
      y: Math.max(full.y, Math.min(full.y + full.h - h, cy - h / 2)),
      w,
      h,
    };
  };
  const [box, setBox] = useState(() => (mobile ? zoomedBox(W / 2, H / 2) : full));
  const [target, setTarget] = useState(box);
  const zoomed = mobile && target.w < full.w;
  const drag = useRef(null);

  useEffect(() => {
    // ease the viewBox toward the target
    let raf;
    const step = () => {
      setBox((b) => {
        const k = 0.22;
        const nb = { x: b.x + (target.x - b.x) * k, y: b.y + (target.y - b.y) * k, w: b.w + (target.w - b.w) * k, h: b.h + (target.h - b.h) * k };
        if (Math.abs(nb.w - target.w) < 0.5 && Math.abs(nb.x - target.x) < 0.5 && Math.abs(nb.y - target.y) < 0.5) return target;
        raf = requestAnimationFrame(step);
        return nb;
      });
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const toSvg = (e) => {
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
  };
  const onBackgroundClick = (e) => {
    if (drag.current?.moved) return;
    setSelected(null);
    if (!mobile) return;
    if (zoomed) setTarget(full);
    else {
      const p = toSvg(e);
      setTarget(zoomedBox(p.x, p.y));
    }
  };
  const onPointerDown = (e) => {
    if (!zoomed) return;
    drag.current = { x: e.clientX, y: e.clientY, box: target, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || !zoomed) return;
    const k = target.w / svgRef.current.clientWidth;
    const dx = (e.clientX - d.x) * k;
    const dy = (e.clientY - d.y) * k;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    if (!d.moved) return;
    const nb = zoomedBox(d.box.x + d.box.w / 2 - dx, d.box.y + d.box.h / 2 - dy);
    setTarget(nb);
    setBox(nb);
  };
  const onPointerUp = () => {
    setTimeout(() => { drag.current = null; }, 0);
  };
  const lit = useMemo(() => (focus ? new Set([focus, ...(adj[focus] || [])]) : null), [focus, adj]);

  const visible = (n) => (n.type === 'item' ? true : !off[n.d]);
  const cls = (n) => `sg-node sg-${n.type}${lit && !lit.has(n.id) ? ' dim' : ''}${selected === n.id ? ' sel' : ''}`;
  const order = { skill: 0, hub: 1, item: 2 };
  const drawn = layout.nodes.filter(visible).sort((a, b) => order[a.type] - order[b.type]);

  return (
    <div className="sg">
      <p className="sg-hint">Hover or tap to trace connections. Click a job or project to see what it took.</p>
      <div className="sg-chips">
        {data.disciplines.map((d) => (
          <button
            type="button"
            key={d.id}
            className={`sg-chip${off[d.id] ? ' off' : ''}`}
            onClick={() => setOff((o) => ({ ...o, [d.id]: !o[d.id] }))}
          >
            <i style={{ background: color[d.id] }} />
            {d.name}
          </button>
        ))}
      </div>

      {mobile && (
        <p className="sg-zoomhint">{zoomed ? 'Drag to look around. Tap empty space to see the whole graph.' : 'Tap anywhere to zoom in there.'}</p>
      )}
      <svg
        ref={svgRef}
        className={`sg-graph${mobile ? ' sg-mobile' : ''}${zoomed ? ' zoomed' : ''}`}
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        onClick={onBackgroundClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <rect x={full.x} y={full.y} width={full.w} height={full.h} fill="transparent" />
        <g>
          {layout.links.filter((l) => visible(l.source) && visible(l.target)).map((l) => {
            const on = lit && (l.source.id === focus || l.target.id === focus);
            return (
              <line
                key={`${l.source.id}-${l.target.id}`}
                x1={l.source.x} y1={l.source.y} x2={l.target.x} y2={l.target.y}
                stroke={l.kind === 'hub' ? color[l.source.d] : '#233C67'}
                strokeOpacity={on ? 0.85 : lit ? 0.05 : l.kind === 'hub' ? 0.4 : 0.14}
                strokeWidth={on ? 2 : 1.2}
              />
            );
          })}
        </g>
        <g>
          {drawn.map((n) => {
            const h = {
              onMouseEnter: () => setHover(n.id),
              onMouseLeave: () => setHover(null),
              onClick: (e) => { e.stopPropagation(); if (drag.current?.moved) return; setSelected((c) => (c === n.id ? null : n.id)); },
            };
            if (n.type === 'hub') {
              return (
                <g key={n.id} className={cls(n)} {...h}>
                  <circle cx={n.x} cy={n.y} r={n.r} fill={color[n.d]} fillOpacity="0.12" stroke={color[n.d]} strokeWidth="2.2" strokeDasharray="4 3" />
                  <text x={n.x} y={n.y + n.r + 18} textAnchor="middle" className="sg-t-hub" fill={color[n.d]}>{n.name}</text>
                </g>
              );
            }
            if (n.type === 'item') {
              const w = itemWidth(n.name, K);
              return (
                <g key={n.id} className={cls(n)} {...h}>
                  <rect x={n.x - w / 2} y={n.y - 15} width={w} height="30" rx="15" />
                  <text x={n.x} y={n.y + 5} textAnchor="middle" className="sg-t-item">{n.name}</text>
                </g>
              );
            }
            const { lv } = n.skill;
            return (
              <g key={n.id} className={cls(n)} {...h}>
                {lv ? (
                  <circle cx={n.x} cy={n.y} r={n.r} fill={color[n.d]} fillOpacity={0.35 + lv * 0.13} stroke="#fffef8" strokeWidth="1.5" />
                ) : (
                  <circle cx={n.x} cy={n.y} r={n.r} fill="none" stroke={color[n.d]} strokeWidth="1.8" />
                )}
                <text x={n.lx} y={n.ly} textAnchor={n.la} className={`sg-t-skill${lv >= 4 ? ' strong' : ''}`}>{n.skill.name}</text>
              </g>
            );
          })}
        </g>
      </svg>

      <div className="sg-legend">
        Dot size = skill level
        {[1, 3, 5].map((lv) => (
          <span key={lv}><i style={{ width: 8 + lv * 3.6, height: 8 + lv * 3.6 }} />{lv}</span>
        ))}
      </div>

      {selected && <Detail id={selected} layout={layout} data={data} color={color} onPick={setSelected} />}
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
