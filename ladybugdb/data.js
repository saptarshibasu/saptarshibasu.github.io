/* example graph data */
const people = [['Alice', 60, 60], ['Bob', 260, 50], ['Carol', 270, 170], ['Dan', 80, 170]];
const follows = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 0], [2, 3], [3, 0]];

// Draws the example graph into an <svg>, highlighting the out-edges of node sel.
function drawPeople(svgEl, sel, pick, numbered, edges = follows) {
  const out = edges.filter(e => e[0] === sel).map(e => e[1]);
  const marker = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(${color})"/></marker>`;
  let svg = `<defs>${marker('arr', '--mute')}${marker('arrHi', '--acc')}</defs>`;
  [...edges].sort((p, q) => (q[0] === sel) - (p[0] === sel)).forEach(([a, b]) => {
    const [, x1, y1] = people[a], [, x2, y2] = people[b];
    const d = Math.hypot(x2 - x1, y2 - y1);
    // control point to one side of the straight line
    const cx = (x1 + x2) / 2 - (y2 - y1) / d * 24, cy = (y1 + y2) / 2 + (x2 - x1) / d * 24;
    const trim = (x, y) => { const l = Math.hypot(cx - x, cy - y); return [x + (cx - x) / l * 28, y + (cy - y) / l * 28]; };
    const [sx, sy] = trim(x1, y1), [tx, ty] = trim(x2, y2);
    svg += `<path d="M${sx} ${sy}Q${cx} ${cy} ${tx} ${ty}" fill="none" style="stroke:var(${a === sel ? '--acc' : '--mute'});stroke-width:${a === sel ? 3 : 1.5}" marker-end="url(#${a === sel ? 'arrHi' : 'arr'})"/>`;
  });
  people.forEach(([n, x, y], i) => {
    const label = numbered ? `${i} ${n}` : n;
    svg += `<g data-i="${i}" style="cursor:pointer" tabindex="0" role="button" aria-label="${n}"><circle cx="${x}" cy="${y}" r="26" style="fill:var(${i === sel ? '--hi' : out.includes(i) ? '--soft' : '--card'});stroke:var(--acc)"/><text x="${x}" y="${y + 4}" text-anchor="middle">${label}</text></g>`;
  });
  const focused = svgEl.contains(document.activeElement) ? document.activeElement.dataset.i : null;
  svgEl.innerHTML = svg;
  svgEl.querySelectorAll('g').forEach(g => {
    g.onclick = () => pick(+g.dataset.i);
    g.onkeydown = e => { if (e.key === 'Enter') pick(+g.dataset.i); };
  });
  if (focused !== null) svgEl.querySelector(`g[data-i="${focused}"]`).focus();
}

// The same graph for a lesson: real buttons over a drawing of the arrows. Returns the function that draws it.
// edges: [from, to] pairs. waiting: one more pair that is asked for, but not stored yet.
// asks: the page asks about this person, so the arrows give no answer and the choice stays.
function personGraph(box, pick) {
  const spots = [[50, 34], [230, 34], [230, 150], [50, 150]];
  const graph = el('div', {className: 'graph', innerHTML: '<svg viewBox="0 0 280 184" aria-hidden="true"></svg>'}, box);
  graph.setAttribute('role', 'group');
  graph.setAttribute('aria-label', 'Choose a person');
  const nodes = people.map(([name], p) => {
    const b = el('button', {textContent: name}, graph);
    b.style.left = spots[p][0] / 2.8 + '%';
    b.style.top = spots[p][1] + 'px';
    b.onclick = () => pick(p);
    return b;
  });
  const arrow = ([a, b], cls) => {
    const [x1, y1] = spots[a], [x2, y2] = spots[b], d = Math.hypot(x2 - x1, y2 - y1);
    const cx = (x1 + x2) / 2 - (y2 - y1) / d * 22, cy = (y1 + y2) / 2 + (x2 - x1) / d * 22;
    // stop at the edge of the button: a box of 68 x 44
    const edge = (x, y) => {
      const k = Math.min(40 / Math.max(1, Math.abs(cx - x)), 27 / Math.max(1, Math.abs(cy - y)));
      return `${x + (cx - x) * k} ${y + (cy - y) * k}`;
    };
    return `<path class="${cls}" d="M${edge(x1, y1)}Q${cx} ${cy} ${edge(x2, y2)}" marker-end="url(#tip${cls === 'on' ? 'On' : ''})"/>`;
  };
  const tip = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
  return (who, edges = follows, waiting, asks) => {
    graph.firstChild.innerHTML = `<defs>${tip('tip')}${tip('tipOn')}</defs>`
      + edges.filter(e => asks || e[0] !== who).map(e => arrow(e, '')).join('')
      + edges.filter(e => !asks && e[0] === who).map(e => arrow(e, 'on')).join('')
      + (waiting ? arrow(waiting, 'wait') : '');
    nodes.forEach((b, p) => { b.setAttribute('aria-pressed', p === who); b.disabled = !!asks; });
  };
}
