/* two plans for one join. The build side counts two times, the other side one time */
const fig = steps($('figure'), {
  names: ['Next: two plans', 'Next: compare them', 'Show me', 'Next: other numbers'],
  guess: {
    at: 2,
    answers: [
      ['Plan 1: build from A', '<b>✓ Yes.</b> Only 10 rows count two times: 80 + 2 × 10 = 100.'],
      ['Plan 2: build from B', '<b>No.</b> Then 80 rows count two times: 10 + 2 × 80 = 170. The other plan costs 100.'],
      ['The costs are equal', '<b>No.</b> Both plans read the same rows, but they put a different number of rows in the table.']
    ],
    shown: 'Plan 1 puts only 10 rows in the table, so only 10 rows count two times.'
  },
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

ask($('check1'), [
  ['From A', 'The cost would be 20 + 2 × 500 = 1020. The other plan costs 540.'],
  ['From B', 'The cost is 500 + 2 × 20 = 540. The other plan costs 1020.', true],
  ['From both sides', 'A hash join builds the table from one side only. The rows of the other side search it.']
]);
ask($('check2'), [
  ['The result is wrong', 'Every plan gives the same rows. The estimate changes only the choice of the plan.'],
  ['The query is slower than with another plan', 'The planner compared costs that were not correct, so it can choose a plan with more work.', true],
  ['The query always fails', 'The number of rows does not have to agree with the estimate. The plan only needs more work.']
]);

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

/* rewrite rules, in the order in which they run */
const rules = [
  ['1. Remove a join that adds nothing', 'RETURN e.since\n  JOIN on b\n    EXTEND a -> b\n      SCAN a\n    SCAN b', 'RETURN e.since\n  EXTEND a -> b\n    SCAN a',
    'The query does not use b, so the engine does not have to read its table.'],
  ['2. Answer a count from metadata', 'COUNT(*)\n  EXTEND a -> b\n    SCAN a', 'COUNT FROM TABLE Follows',
    'The engine knows the number of relationships and does not have to read them.'],
  ['3. Move filters down', 'FILTER p.id = 7\n  EXTEND p -> q\n    SCAN p', 'EXTEND p -> q\n  INDEX LOOKUP p.id = 7',
    'Filter as early as possible. This rule also chooses an index for the filter and skips partitions. It lets a scan use the smallest and largest value of each segment.'],
  ['4. Read only the necessary columns', 'RETURN p.name\n  SCAN p (all properties)', 'RETURN p.name\n  SCAN p (name)',
    'The engine does not read columns that no step uses. It also does not copy them into hash tables.'],
  ['5. Move LIMIT down', 'LIMIT 10\n  RETURN p.name\n    SCAN p', 'LIMIT 10\n  RETURN p.name\n    SCAN p (stop early)',
    'The steps below learn how many rows are sufficient, if this is safe.'],
  ['6. Send node IDs to the other side of a join', 'JOIN on b\n  EXTEND a -> b\n  FILTER b.age > 60\n    SCAN b', 'JOIN on b\n  EXTEND a -> b (only marked b)\n  MARK the b that were found\n    FILTER b.age > 60\n      SCAN b',
    'One side runs first and marks its nodes in a semi-mask. The other side can then skip the nodes without a mark.'],
  ['7. Sort and limit together', 'LIMIT 10\n  ORDER BY p.age\n    SCAN p', 'TOP 10 BY p.age\n  SCAN p',
    'The engine keeps only the best 10 rows in memory, so it does not have to sort all rows. If the query returns other columns, the engine can read them later, only for these rows.'],
  ['8. Decide where to flatten', 'COUNT(*) per a\n  EXTEND a -> b\n    SCAN a', 'COUNT(*) per a\n  EXTEND a -> b (neighbors stay a list)\n    SCAN a',
    'The rules before this one work on a plan without factorization. This rule adds factorization again. It flattens a list only where a step needs single rows.']
];
choices($('rule'), rules.map(r => r[0]), i => {
  $('ruleA').textContent = rules[i][1];
  $('ruleB').textContent = rules[i][2];
  $('ruleText').textContent = rules[i][3];
});
