/* one program: which objects exist after each call, and which rows are in memory */
const calls = ['// the program starts', 'Database database("people.lbdb")', 'Connection connection(&database)',
  'auto result = connection.query("MATCH (a:Person)-[:Follows]->(b:Person) WHERE a.name = \'Alice\' RETURN b.name")'];
calls.push(calls[3], 'auto row = result->getNext()');
const objects = [['Your program', 'runs', 'runs', 0], ['Database', 'not open', 'one open file', 1],
  ['Connection', 'not open', 'one session', 2]];
const rows = ['Bob', 'Carol', 'Dan'];
const fig = steps($('figure'), {
  names: ['Next: open the database', 'Next: open a connection', 'Next: run a query', 'Show me', 'Next: read a row'],
  guess: {
    at: 3,
    answers: [
      ['Only the first row', '<b>No.</b> The engine does not stop after the first row. It runs the query to its end, so all three rows are there.'],
      ['All three rows', '<b>✓ Yes.</b> The call returns only when the result is complete.'],
      ['None: the engine starts when the program asks for a row', '<b>No.</b> The engine runs the query during the call. All three rows are there when it returns.']
    ],
    shown: 'All three rows. The call returns only when the result is complete.'
  },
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

ask($('check1'), [
  ['One', 'The engine does not wait for <code>getNext</code>. It runs the complete query before <code>query</code> returns.'],
  ['One batch', 'The operators work in batches, but the call returns only after the last one.'],
  ['A million', 'The result is complete before the program reads the first row. With <code>LIMIT 1</code>, the result has only one row.', true]
]);
ask($('check2'), [
  ['One connection for each thread', 'One connection runs one call at a time. The connections share one database.', true],
  ['One connection that both threads use', 'This works, but the second call waits until the first one ends.'],
  ['One database server', 'There is no server. The program opens more connections in its own process.']
]);

/* prepared statements */
const prep = [
  ['No change: same parameter types', 'The engine uses the stored physical plan again. It does not parse, bind, plan or map the statement.'],
  ['A parameter has a different type', 'The engine binds and plans the statement again for the new types, and stores the new plan.'],
  ['The schema of a table changed', 'Every catalog change increases a version number. The stored plan has an older number, so the engine plans the statement again.'],
  ['The statement has a parameter in SKIP or LIMIT', 'The number is a part of the plan, so the engine plans the statement again for every run.'],
  ['The statement uses an attached database', 'The other database can change without the knowledge of this one, so the engine plans the statement again for every run.']
];
choices($('prep'), prep.map(p => p[0]), i => { $('prepText').textContent = prep[i][1]; });
