/* example graph data */
const people = [['Alice', 60, 60], ['Bob', 260, 50], ['Carol', 270, 170], ['Dan', 80, 170]];
const follows = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 0], [2, 3], [3, 0]];

// Draws the example graph: real buttons over a drawing of the arrows. Returns the function that draws it.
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
