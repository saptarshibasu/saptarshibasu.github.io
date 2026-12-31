/* Neighbor lists of four people. A relationship keeps its key, so its cell can move between steps. */
const people = ['Alice', 'Bob', 'Carol', 'Dan'];
const spots = [[50, 34], [230, 34], [230, 150], [50, 150]];
const early = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 0], [2, 3], [3, 0]];
const added = [[2, 1], [3, 2]];
// for each step: end and length of each person, the relationships added so far, and the marks
const states = [
  {end: [3, 5, 7, 9], length: [3, 1, 2, 1], added: 0, regions: ['1 free', '1 free'], marks: {}},
  {end: [3, 5, 8, 9], length: [3, 1, 3, 1], added: 1, regions: ['no change', 'written again, full'], marks: {'2>1': 'new', '3>0': 'moved'}},
  {end: [3, 5, 8, 9], length: [3, 1, 3, 1], added: 1, waiting: 1, regions: ['1 free', 'full'], marks: {}},
  {end: [3, 5, 8, 12], length: [3, 1, 3, 2], added: 2, regions: ['written again', 'written again, 2 free'], marks: {'3>2': 'new'}}
];
let step = 0, who = 0;
const startOf = (s, p) => p ? s.end[p - 1] : 0;
const words = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

const fig = steps($('figure'), {
  names: ['Next: Carol follows Bob', 'Next: Dan follows Carol', 'Show me'],
  guess: {
    at: 2,
    answers: [
      ['It uses the free slot in region 0', '<b>Not this time.</b> With that slot, the whole row would be 100% full. The limit for the whole row is 80%, so that later relationships still find space.'],
      ['It makes only region 1 longer', '<b>No.</b> The engine never makes one region longer alone. It tries a wider part of the row. Here that is the whole row, and it would be too full.'],
      ['It writes the whole row again', '<b>✓ Yes.</b> The free slot in region 0 is not enough. The whole row would be 100% full, and its limit is 80%.']
    ],
    shown: 'The free slot in region 0 is not enough. The whole row would be 100% full, and its limit is 80%.'
  },
  // each step starts with the person that it is about
  draw: i => { step = i; who = [0, 2, 3, 3][i]; draw(); }
});

/* the graph: real buttons over a drawing of the arrows */
const graph = el('div', {className: 'graph'}, fig.picture);
graph.setAttribute('role', 'group');
graph.setAttribute('aria-label', 'Choose a person');
graph.innerHTML = '<svg viewBox="0 0 280 184" aria-hidden="true"></svg>';
const nodes = people.map((name, p) => {
  const b = el('button', {textContent: name}, graph);
  b.style.left = spots[p][0] / 2.8 + '%';
  b.style.top = spots[p][1] + 'px';
  b.onclick = () => { who = p; draw(); };
  return b;
});
const about = el('p', {className: 'about'}, fig.picture);
about.setAttribute('aria-live', 'polite');
function drawGraph(s) {
  const arrow = ([a, b], cls) => {
    const [x1, y1] = spots[a], [x2, y2] = spots[b], d = Math.hypot(x2 - x1, y2 - y1);
    const cx = (x1 + x2) / 2 - (y2 - y1) / d * 22, cy = (y1 + y2) / 2 + (x2 - x1) / d * 22;
    // stop at the edge of the button: a box of 68 x 44
    const edge = (x, y) => {
      const k = Math.min(40 / Math.max(1, Math.abs(cx - x)), 27 / Math.max(1, Math.abs(cy - y)));
      return `${x + (cx - x) * k} ${y + (cy - y) * k}`;
    };
    return `<path class="${cls}" d="M${edge(x1, y1)}Q${cx} ${cy} ${edge(x2, y2)}" marker-end="url(#tip${cls.includes('on') ? 'On' : ''})"/>`;
  };
  const tip = id => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
  const now = early.concat(added.slice(0, s.added));
  graph.firstChild.innerHTML = `<defs>${tip('tip')}${tip('tipOn')}</defs>`
    + now.filter(e => e[0] !== who).map(e => arrow(e, '')).join('')
    + now.filter(e => e[0] === who).map(e => arrow(e, 'on')).join('')
    + (s.waiting ? arrow(added[1], 'wait') : '');
  nodes.forEach((b, p) => b.setAttribute('aria-pressed', p === who));
}

/* the row: every part has a place, so that a change of place is a movement */
const row = el('div', {className: 'rowbox'}, fig.picture);
row.setAttribute('aria-hidden', 'true');
const parts = new Map();
function put(key, cls, html, x, y, w, h) {
  let e = parts.get(key);
  if (!e) parts.set(key, e = el('div', {}, row));
  e.className = cls;
  e.innerHTML = html;
  Object.assign(e.style, {transform: `translate(${x}px,${y}px)`, width: w + 'px', height: h + 'px'});
  return key;
}
function drawRow(s) {
  const wide = row.clientWidth >= 600, gap = 16;
  const size = Math.floor(wide ? Math.min(62, (row.clientWidth - gap) / 12) : Math.min(56, row.clientWidth / 7));
  const place = slot => {
    const second = slot >= s.end[1];
    return wide ? [slot * size + (second ? gap : 0), 0] : [(second ? slot - s.end[1] : slot) * size, second ? 132 : 0];
  };
  const used = new Set();
  const add = (...a) => used.add(put(...a));
  row.style.height = (wide ? 124 : 256) + 'px';
  s.regions.forEach((note, r) => {
    const from = r ? s.end[1] : 0, [x, y] = place(from);
    add('r' + r, 'regionname', `<b>Region ${r}</b> ${note}`, x, y, Math.max((s.end[2 * r + 1] - from) * size, 150), 24);
  });
  for (let slot = 0; slot < s.end[3]; slot++) {
    const [x, y] = place(slot);
    add('s' + slot, 'slot', `<i>free</i><small>${slot}</small>`, x, y + 28, size, 68);
  }
  people.forEach((name, p) => {
    const list = early.concat(added.slice(0, s.added)).filter(e => e[0] === p).map(e => e[1]);
    // new relationships go to the end of a list
    list.forEach((to, i) => {
      const [x, y] = place(startOf(s, p) + i), mark = s.marks[`${p}>${to}`];
      add(`${p}>${to}`, 'rel' + (p === who ? ' on' : '') + (mark ? ' changed' : ''), people[to] + (mark ? `<small>${mark}</small>` : ''), x + 2, y + 30, size - 4, 44);
    });
    const [x, y] = place(startOf(s, p));
    add('o' + p, 'owner' + (p === who ? ' on' : ''), name, x + 2, y + 98, list.length * size - 4, 24);
  });
  parts.forEach((e, key) => { if (!used.has(key)) { e.remove(); parts.delete(key); } });
}

/* end and length */
const pick2 = people.map((name, p) => {
  const b = el('button', {textContent: name}, $('pick2'));
  b.onclick = () => { who = p; draw(); };
  return b;
});
function drawArrays(s) {
  const line = (name, values, hit, note) => `<tr><th><code>${name}</code></th>${values.map((v, p) =>
    `<td class="${p === hit ? 'on' : ''}">${v}<small>${p === hit ? note : ''}</small></td>`).join('')}</tr>`;
  $('arrays').innerHTML = `<tr><td></td>${people.map(n => `<th>${n}</th>`).join('')}</tr>`
    + line('end', s.end, who - 1, 'start') + line('length', s.length, who, 'how many');
  const start = startOf(s, who), n = s.length[who];
  $('lookup').innerHTML = (who ? `<b>${people[who]}:</b> the space of ${people[who - 1]} stops at ${start}, so the list starts at ${start}. `
    : `<b>Alice</b> is the first person, so the list starts at 0. `) + `It has ${n} ${n > 1 ? 'entries' : 'entry'}.`;
  pick2.forEach((b, p) => b.setAttribute('aria-pressed', p === who));
}

function draw() {
  const s = states[step], start = startOf(s, who), n = s.length[who];
  const list = early.concat(added.slice(0, s.added)).filter(e => e[0] === who).map(e => people[e[1]]);
  about.innerHTML = `<b>${people[who]}</b> follows ${words(list)}. The list is at ${n > 1 ? 'positions' : 'position'} ${words(list.map((_, i) => start + i))}.`;
  drawGraph(s);
  drawRow(s);
  drawArrays(s);
}
fig.start();
addEventListener('resize', () => drawRow(states[step]));

ask($('check1'), [
  ['At 7', 'That was the place before the list moved. The space of Carol now stops at 8, and Dan is next.'],
  ['At 8', 'The space of the person before Dan stops at 8. That person is Carol.', true],
  ['At 9', '9 is where the space of Dan stops, not where it starts.']
]);
ask($('check2'), [
  ['Yes', 'The region is full, so the new relationship does not fit. The engine must use a wider part of the row.'],
  ['No', 'The region is full, so the engine must use a wider part of the row. That part is full too, so in the end it writes the whole row again.', true]
]);
