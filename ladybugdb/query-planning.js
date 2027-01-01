/* two plans for one join. The build side counts two times, the other side one time */
const fig = steps($('figure'), {
  names: ['Next: two plans', 'Next: compare them', 'Next: the costs', 'Next: other numbers'],
  draw: i => {
    [[sideA, 10], [sideB, 80]].forEach(([slider, rows]) => {
      slider.disabled = i < 4;
      if (i < 4) slider.value = rows;
    });
    drawPlans(i);
  }
});
const slider = name => {
  const label = el('label', {className: 'chk', innerHTML: `<span>Rows on side ${name}</span>`}, fig.picture);
  const input = el('input', {type: 'range', min: 1, max: 100, id: 'side' + name}, label);
  input.oninput = () => drawPlans(4);
  el('b', {}, label);
  return input;
};
const sideA = slider('A'), sideB = slider('B');
const plans = el('div', {className: 'panes'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
function drawPlans(i) {
  const rows = [+sideA.value, +sideB.value], names = ['A', 'B'];
  [sideA, sideB].forEach((s, k) => { s.nextSibling.textContent = rows[k]; });
  const costs = [0, 1].map(k => rows[1 - k] + 2 * rows[k]), best = Math.min(...costs);
  plans.innerHTML = '';
  if (i) names.forEach((name, k) => {
    const pane = el('div', {}, plans), other = names[1 - k];
    el('p', {className: 'label', innerHTML: `<b>Plan ${k + 1}</b>, build from ${name}`}, pane);
    el('pre', {textContent: `HASH JOIN\n  search: ${other}, ${rows[1 - k]} rows\n  build:  ${name}, ${rows[k]} rows`}, pane);
    if (i < 2) return;
    const box = el('div', {className: 'cells'}, pane), known = i > 2;
    el('div', {
      className: 'cell' + (known ? costs[k] === best ? ' on' : '' : ' free') + (i === 3 ? ' changed' : ''),
      innerHTML: `<b>cost ${known ? costs[k] : '?'}</b><small>${known ? `${rows[1 - k]} + 2 × ${rows[k]}` : 'not known yet'}</small>`
    }, box);
  });
  note.textContent = i < 3 ? '' : costs[0] === costs[1] ? 'The costs are equal.' : `The planner uses plan ${costs[0] < costs[1] ? 1 : 2}. It builds from ${costs[0] < costs[1] ? 'A' : 'B'}, the smaller side.`;
}
fig.picture.style.minHeight = '285px';
fig.show(0);


/* join order */
const dp = [
  ['Level 1', ['a', 'e', 'b'], 'Plans for single pieces: a node scan or a relationship scan.'],
  ['Level 2', ['a + e', 'e + b'], 'Join connected pieces. The planner joins a node and a relationship with an extend if possible. If not, it uses a hash join.'],
  ['Level 3', ['a + e + b'], 'Combine a smaller group with the other pieces, for every split. The planner uses the cheapest complete plan.']
];
choices($('dp'), dp.map(x => x[0]), i => {
  $('dpCells').innerHTML = '';
  dp[i][1].forEach(c => el('div', {className: 'cell', textContent: c}, $('dpCells')));
  $('dpText').textContent = dp[i][2];
});

/* intersect */
const na = [2, 4, 5, 8, 9, 12], nb = [1, 4, 8, 10, 12, 15];
let ia, ib, found;
function drawIs(text) {
  const list = (box, values, at) => {
    $(box).innerHTML = '';
    values.forEach((v, i) => el('div', {className: 'cell' + (i === at ? ' hi' : i < at ? ' dim' : ''), textContent: v}, $(box)));
  };
  list('listA', na, ia);
  list('listB', nb, ib);
  list('listOut', found, -1);
  $('isText').textContent = text;
  $('isStep').disabled = ia >= na.length || ib >= nb.length;
}
function resetIs() { ia = 0; ib = 0; found = []; drawIs('Compare the two values with a highlight.'); }
$('isStep').onclick = () => {
  const x = na[ia], y = nb[ib];
  let text;
  if (x === y) { found.push(x); ia++; ib++; text = `${x} is in both lists: a match.`; }
  else if (x < y) { ia++; text = `${x} < ${y}: advance a.`; }
  else { ib++; text = `${y} < ${x}: advance b.`; }
  if (ia >= na.length || ib >= nb.length) text += ' One list has no more values, so the operator stops.';
  drawIs(text);
};
$('isReset').onclick = resetIs;
resetIs();

/* rewrite rules, in the order in which they run: name, plan before, plan after, changes, more about the rule.
   rulePlans in lesson.js explains the fields of a change */
const rules = [
  ['1. Remove a join that adds nothing', 'RETURN e.since\n  JOIN on b\n    EXTEND a -> b\n      SCAN a\n    SCAN b', 'RETURN e.since\n  EXTEND a -> b\n    SCAN a',
    [{kind: 'removed', from: [1, 4], text: 'The join only adds the properties of b. The query does not use them, so the engine does not have to read the table of b.'}], ''],
  ['2. Answer a count from metadata', 'COUNT(*)\n  EXTEND a -> b\n    SCAN a', 'COUNT FROM TABLE Follows',
    [{kind: 'changed', from: [0, 1, 2], to: [0], text: 'One step replaces three. The engine knows the number of relationships and does not have to read them.'}], ''],
  ['3. Move filters down', 'FILTER p.id = 7\n  EXTEND p -> q\n    SCAN p', 'EXTEND p -> q\n  INDEX LOOKUP p.id = 7',
    [{kind: 'moved', from: [0], to: [1], was: 'p.id = 7', now: 'p.id = 7', text: 'The filter is now below the extend. The extend gets one node, and not every node of the table.'},
      {kind: 'changed', from: [2], to: [1], was: 'SCAN p', now: 'INDEX LOOKUP', text: 'The engine finds the node with the index of the primary key, and does not read the full table.'}],
    'This rule also skips partitions. It lets a scan skip each segment, a part of a column, whose smallest and largest value show that no row can match.'],
  ['4. Read only the necessary columns', 'RETURN p.name\n  SCAN p (all properties)', 'RETURN p.name\n  SCAN p (name)',
    [{kind: 'changed', from: [1], to: [1], was: '(all properties)', now: '(name)', text: 'The engine does not read columns that no step uses. It also does not copy them into hash tables.'}], ''],
  ['5. Move LIMIT down', 'LIMIT 10\n  RETURN p.name\n    SCAN p', 'LIMIT 10\n  RETURN p.name\n    SCAN p (stop early)',
    [{kind: 'changed', from: [2], to: [2], now: '(stop early)', text: 'The scan learns how many rows are sufficient, if this is safe. It does not have to read the full table.'}], ''],
  ['6. Send node IDs to the other side of a join', 'JOIN on b\n  EXTEND a -> b\n  FILTER b.age > 60\n    SCAN b', 'JOIN on b\n  EXTEND a -> b (only marked b)\n  MARK the b that were found\n    FILTER b.age > 60\n      SCAN b',
    [{kind: 'new', to: [2], text: 'This side of the join runs first. The new step writes each b that the filter keeps into a list, the semi-mask. This is the mark.'},
      {kind: 'changed', from: [1], to: [1], now: '(only marked b)', text: 'The other side skips each b without a mark. The join would remove these rows later.'}], ''],
  ['7. Sort and limit together', 'LIMIT 10\n  ORDER BY p.age\n    SCAN p', 'TOP 10 BY p.age\n  SCAN p',
    [{kind: 'changed', from: [0, 1], to: [0], text: 'One step replaces two. It keeps only the best 10 rows in memory, so the engine does not have to sort all rows.'}],
    'If the query returns other columns, the engine can read them later, only for these rows.'],
  ['8. Decide where to flatten', 'COUNT(*) per a\n  EXTEND a -> b\n    SCAN a', 'COUNT(*) per a\n  EXTEND a -> b (neighbors stay a list)\n    SCAN a',
    [{kind: 'changed', from: [1], to: [1], now: '(neighbors stay a list)', text: 'The count needs only the length of the list. So the extend does not make one row for each neighbor.'}],
    'To keep the neighbors of a node as one list is factorization. To flatten is to make single rows from the list. The rules before this one work on a plan with single rows. This rule puts the lists back, and flattens a list only where a step needs single rows.']
];
choices($('rule'), rules.map(r => r[0]), i => {
  const [, before, after, changes, text] = rules[i];
  rulePlans([{plan: before}, {plan: after, changes}]).draw($('rulePlan'), 1);
  $('ruleText').textContent = text;
});
