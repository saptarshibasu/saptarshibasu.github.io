/* a search from Bob, one hop at a time. For each step: the frontier, the people whose arrows the engine follows */
const levels = [[[1], []], [[2], [1]], [[0, 3], [2]], [[0, 3], [0, 3]], [[], []]];
const hopsOf = [2, 0, 1, 2], reachedAt = [2, 0, 1, 2]; // for each person: the hops, and the step that finds them
const fig = steps($('figure'), {
  names: ['Next: one hop', 'Next: two hops', 'Next: three hops', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['It goes around the circle again', '<b>No.</b> With <code>SHORTEST</code>, the search visits each node one time.'],
      ['It stops', '<b>✓ Yes.</b> Every arrow leads to a person that the search already reached.'],
      ['It gives these people a larger number of hops', '<b>No.</b> The query asks for the shortest path. The first number is the smallest.']
    ],
    shown: 'Every arrow leads to a person that the search already reached.'
  },
  draw: i => {
    const [front, from] = levels[i];
    graph(-1);
    // the arrows that the engine follows in this step, and the frontier
    [...side.querySelectorAll('svg>path')].forEach((p, k) => {
      if (!from.includes(follows[k][0])) return;
      p.setAttribute('class', 'on');
      p.setAttribute('marker-end', 'url(#tipOn)');
    });
    side.querySelectorAll('button').forEach((b, p) => {
      b.disabled = true;
      b.setAttribute('aria-pressed', front.includes(p));
    });
    hops.innerHTML = '';
    people.forEach(([name], p) => {
      const known = i >= reachedAt[p];
      el('div', {
        className: 'cell' + (known ? '' : ' free') + (front.includes(p) ? ' on' : '') + (i && i === reachedAt[p] ? ' changed' : ''),
        innerHTML: `<b>${name}</b><small>${!known ? 'not reached' : p === 1 ? 'start' : hopsOf[p] === 1 ? '1 hop' : hopsOf[p] + ' hops'}</small>`
      }, hops);
    });
    note.innerHTML = `<b>Frontier:</b> ${front.map(p => people[p][0]).join(', ') || 'empty'}`;
  }
});
const side = el('div', {className: 'withGraph'}, fig.picture);
const graph = personGraph(side, () => {});
side.firstChild.setAttribute('aria-label', 'The four people and who they follow');
const about = el('div', {className: 'side'}, side);
el('p', {className: 'label', innerHTML: '<b>What the search knows</b>'}, about);
const hops = el('div', {className: 'cells'}, about);
const note = el('p', {className: 'label'}, about);
fig.show(0);

ask($('check1'), [
  ['Two', 'The search visits each node one time, and the first visit has the fewest hops.', true],
  ['Three', 'The path over Alice has three hops. The search already found a shorter path.'],
  ['Two and three, in two rows', 'With <code>SHORTEST</code>, the result has one row for Dan.']
]);
ask($('check2'), [
  ['When it reached every node', 'This is correct for <code>SHORTEST</code>. By default, a path can visit a node again.'],
  ['After 30 hops', 'This is the default limit for a pattern without a limit. The setting <code>var_length_extend_max_depth</code> changes it.', true],
  ['Never', 'The engine has a limit for patterns without one.']
]);

/* the search with six nodes */
const at = {A: [40, 100], B: [140, 45], C: [140, 155], D: [260, 45], E: [260, 155], F: [370, 100]};
const links = ['AB', 'AC', 'BD', 'CD', 'CE', 'DF', 'EF', 'DA'];
let depth, seen;
function drawBfs() {
  const front = Object.keys(seen).filter(n => seen[n] === depth);
  let svg = '<defs><marker id="tipOther" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--mute)"/></marker></defs>';
  links.forEach(([a, b]) => {
    const [x1, y1] = at[a], [x2, y2] = at[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bend = a + b === 'DA' ? `Q 140 100` : `L`;
    svg += `<path d="M ${x1 + ux * 21} ${y1 + uy * 21} ${bend} ${x2 - ux * 21} ${y2 - uy * 21}" fill="none" style="stroke:var(--mute);stroke-width:1.5" marker-end="url(#tipOther)"/>`;
  });
  Object.entries(at).forEach(([n, [x, y]]) => {
    const fill = front.includes(n) ? '--hi' : n in seen ? '--line' : '--card';
    svg += `<circle cx="${x}" cy="${y}" r="20" style="fill:var(${fill});stroke:var(--acc)"/><text x="${x}" y="${y + 4}" text-anchor="middle">${n}${n in seen ? ':' + seen[n] : ''}</text>`;
  });
  $('bfs').innerHTML = svg;
}
function resetBfs() {
  depth = 0;
  seen = {A: 0};
  $('bfsStep').disabled = false;
  $('bfsText').textContent = 'Start at A. The frontier is {A}.';
  drawBfs();
}
$('bfsStep').onclick = () => {
  const front = Object.keys(seen).filter(n => seen[n] === depth);
  depth++;
  links.forEach(([a, b]) => { if (front.includes(a) && !(b in seen)) seen[b] = depth; });
  const next = Object.keys(seen).filter(n => seen[n] === depth);
  $('bfsStep').disabled = !next.length;
  $('bfsText').textContent = next.length ? `Iteration ${depth}: new frontier {${next.join(', ')}}.` : `Iteration ${depth}: there are no new nodes, so the search stops.`;
  drawBfs();
};
$('bfsReset').onclick = resetBfs;
$('recQuery').textContent = "MATCH (a {name:'A'})-[r* SHORTEST 1..30]->(b) RETURN b.name, length(r);";
resetBfs();
const semantics = [
  ['WALK', 'The default. Nodes and relationships can repeat. A -> B -> D -> A -> B counts.'],
  ['TRAIL', 'No relationship repeats. A -> B -> D -> A -> C counts. A path with A -> B two times does not count.'],
  ['ACYCLIC', 'By definition, no node repeats, so only paths such as A -> B -> D -> F count. Version 0.25.0 does not check this completely: a result can contain paths that visit a node two times.']
];
choices($('semantics'), semantics.map(x => x[0]), i => { $('semText').textContent = semantics[i][1]; });
