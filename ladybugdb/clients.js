/* one program: which objects exist after each call, and which rows are in memory */
const calls = ['// the program starts', 'Database database("people.lbdb")', 'Connection connection(&database)',
  'auto result = connection.query("MATCH (a:Person)-[:Follows]->(b:Person) WHERE a.name = \'Alice\' RETURN b.name")'];
calls.push(calls[3], 'auto row = result->getNext()');
const objects = [['Your program', 'runs', 'runs', 0], ['Database', 'not open', 'one open file', 1],
  ['Connection', 'not open', 'ready for queries', 2]];
const rows = ['Bob', 'Carol', 'Dan'];
const fig = steps($('figure'), {
  names: ['Next: open the database', 'Next: open a connection', 'Next: run a query', 'Next: the call returns', 'Next: read a row'],
  draw: i => {
    call.textContent = calls[i];
    process.innerHTML = result.innerHTML = '';
    objects.forEach(([name, before, after, from]) => el('div', {
      className: 'cell' + (i < from ? ' free' : i && i === from ? ' changed' : ''),
      innerHTML: `<b>${name}</b><small>${i < from ? before : after}</small>`
    }, process));
    rows.forEach((name, r) => el('div', {
      className: 'cell' + (i < 4 ? ' free' : i === 4 ? ' changed' : r ? '' : ' on'),
      innerHTML: i < 4 ? `row ${r + 1}<small>${i < 3 ? 'empty' : '?'}</small>` : `<b>${name}</b><small>${i === 5 && !r ? 'read now' : 'in memory'}</small>`
    }, result));
    resultName.innerHTML = '<b>The result, in the same process</b>' + (i < 3 ? ': no query yet' : '');
  }
});
el('p', {className: 'label', innerHTML: '<b>The call</b> (C++, simplified)'}, fig.picture);
const call = el('pre', {}, el('div', {className: 'side'}, fig.picture));
el('p', {className: 'label', innerHTML: '<b>In your process</b>'}, fig.picture);
const process = el('div', {className: 'cells'}, fig.picture);
const resultName = el('p', {className: 'label'}, fig.picture);
const result = el('div', {className: 'cells'}, fig.picture);
fig.picture.style.minHeight = '290px';
fig.show(0);


/* prepared statements */
const prep = [
  ['No change: same parameter types', 'The engine uses the stored physical plan again. It does not parse, bind, plan or map the statement.'],
  ['A parameter has a different type', 'The engine binds and plans the statement again for the new types, and stores the new plan.'],
  ['The schema of a table changed', 'Every catalog change increases a version number. The stored plan has an older number, so the engine plans the statement again.'],
  ['The statement has a parameter in SKIP or LIMIT', 'The number is a part of the plan, so the engine plans the statement again for every run.'],
  ['The statement uses a table of another database',
    'The program opened a second database from this one with <code>ATTACH</code>. The version number does not show all changes there: another program can change that database. So the engine plans the statement again for every run.']
];
choices($('prep'), prep.map(p => p[0]), i => { $('prepText').innerHTML = prep[i][1]; });
