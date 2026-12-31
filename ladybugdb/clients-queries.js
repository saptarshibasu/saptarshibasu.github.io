/* one thread runs a query, a second thread stops it. Each row: thread 1, thread 2, the value, state of each batch */
const moments = [
  ['calls query', 'does other work', 'false', ['waits', 'waits', 'waits', 'waits']],
  ['waits', 'does other work', 'false', ['done', 'works', 'waits', 'waits']],
  ['waits', 'calls interrupt()', 'true', ['done', 'works', 'waits', 'waits']],
  ['waits', 'does other work', 'true', ['done', 'done', 'not read', 'not read']],
  ['has the error', 'does other work', 'true', ['done', 'done', 'not read', 'not read']]
];
const fig = steps($('figure'), {
  names: ['Next: the work starts', 'Next: thread 2', 'Next: the worker', 'Next: the call returns'],
  draw: i => {
    const now = moments[i], old = moments[i - 1] || now;
    [mine, value, batches].forEach(box => { box.innerHTML = ''; });
    const cell = (box, name, state, before) => el('div', {
      className: 'cell' + (state === 'works' ? ' on' : state === 'not read' || state === 'waits' && box === batches ? ' free' : '') + (state !== before ? ' changed' : ''),
      innerHTML: `<b>${name}</b><small>${state}</small>`
    }, box);
    cell(mine, 'thread 1', now[0], old[0]);
    cell(mine, 'thread 2', now[1], old[1]);
    cell(value, 'interrupted', now[2], old[2]);
    now[3].forEach((state, b) => cell(batches, 'batch ' + (b + 1), state, old[3][b]));
  }
});
const part = (name, cls = '') => {
  el('p', {className: 'label', innerHTML: `<b>${name}</b>`}, fig.picture);
  return el('div', {className: 'cells ' + cls}, fig.picture);
};
const mine = part('Your program'), value = part('The connection'), batches = part('The worker, with the rows of one table', 'fourths');
el('p', {className: 'label', textContent: 'Simplified: a real query often has several workers and steps.'}, fig.picture);
fig.show(0);


/* prepared statements */
const prep = [
  ['No change: same parameter types', 'The engine runs the stored plan again. It makes no new plan.'],
  ['A parameter has a different type', 'A plan is made for exact types. The engine makes a new plan for the new types, and stores it.'],
  ['The definition of a table changed', 'The change increased the version number. The stored plan has an older number, so the engine makes a new plan.'],
  ['The statement has a parameter in SKIP or LIMIT', 'The value of this parameter is a part of the plan. So the engine makes a new plan for every run.'],
  ['The statement uses a table of another database',
    'The statement <a href="data-sources.html#attach"><code>ATTACH</code></a> opens a second database next to this one. Another program can change the tables there, and this does not increase the version number here. The engine cannot know if the stored plan is still correct, so it makes a new plan for every run.']
];
choices($('prep'), prep.map(p => p[0]), i => { $('prepText').innerHTML = prep[i][1]; });
