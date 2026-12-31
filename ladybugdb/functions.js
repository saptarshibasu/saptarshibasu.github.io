/* one expression for four rows. Each line: its name, the step that fills it, the values */
const lines = [
  ['<b>p.age</b>, the input', 0, ['25', '41', 'NULL', '33']],
  ['<b>p.age * 2</b>', 1, ['50', '82', 'NULL', '66']],
  ['<b>p.age * 2 &gt; 60</b>', 3, ['false', 'true', 'NULL', 'true']]
];
const fig = steps($('figure'), {
  names: ['Next: the first operation', 'Show me', 'Next: the second operation', 'Next: use it in a filter'],
  guess: {
    at: 1,
    answers: [
      ['0', '<b>No.</b> NULL is not the number 0. It means that no value is known.'],
      ['NULL', '<b>✓ Yes.</b> An unknown number times 2 is also unknown.'],
      ['The query stops with an error', '<b>No.</b> NULL is a permitted input. The engine computes the other rows as usual.']
    ],
    shown: 'The result is NULL, because an unknown number times 2 is also unknown.'
  },
  draw: i => {
    lines.forEach(([, from, list], n) => {
      rows[n].innerHTML = '';
      list.forEach((value, r) => {
        // the figure asks for this value in step 1 and shows it in step 2
        const at = n === 1 && r === 2 ? 2 : from, known = i >= at;
        const passed = i === 4 && n === 2 && value === 'true';
        el('div', {
          className: 'cell' + (known ? '' : ' free') + (i && i === at ? ' changed' : '') + (passed ? ' on' : ''),
          innerHTML: `<b>${known ? value : i === 1 && n === 1 ? '?' : '&nbsp;'}</b><small>row ${r}</small>`
        }, rows[n]);
      });
    });
    note.innerHTML = i === 4 ? '<b>Result of the filter:</b> positions 1 and 3' : '&nbsp;';
  }
});
const rows = lines.map(([name]) => {
  el('p', {className: 'label', innerHTML: name}, fig.picture);
  return el('div', {className: 'cells fourths'}, fig.picture);
});
const note = el('p', {className: 'label'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['One time', 'One vector has up to 2,048 rows, so one start is not sufficient for 10,000 rows.'],
  ['At least five times', 'One vector has up to 2,048 rows, and 10,000 rows need at least five vectors.', true],
  ['10,000 times', 'One start computes a full vector. It does not compute one row alone.']
]);
ask($('check2'), [
  ['Yes', 'The engine does not know that the age is more than 60. The result is NULL, and a filter keeps only true.'],
  ['No', 'The result of the comparison is NULL. A filter keeps only the rows with true.', true],
  ['The query fails', 'NULL is a permitted input. The result of the comparison is NULL.']
]);

/* AND / OR with NULL */
const nullState = { op: 0, lhs: 0, rhs: 0 };
const values = [true, false, null];
const show = v => v === null ? 'NULL' : String(v);
function showNull() {
  const and = nullState.op === 0, l = values[nullState.lhs], r = values[nullState.rhs];
  const decides = !and; // the value that settles the answer: false for AND, true for OR
  const result = l === decides || r === decides ? decides : l === null || r === null ? null : !decides;
  $('nullText').textContent = 'Result: ' + show(result) + '. ' + (l === decides
    ? 'The left side is sufficient, so the engine does not compute the right side for this row.'
    : r === decides ? 'The right side is sufficient.'
    : result === null ? 'The unknown value can change the answer, so the answer is unknown.'
    : 'Both sides have a value.') + (result === true ? ' A filter keeps the row.' : ' A filter removes the row.');
}
choices($('op'), ['AND', 'OR'], i => { nullState.op = i; showNull(); });
choices($('lhs'), values.map(show), i => { nullState.lhs = i; showNull(); });
choices($('rhs'), values.map(show), i => { nullState.rhs = i; showNull(); });

/* cost of each version */
const versions = ['INT64', 'DOUBLE', 'STRING'];
const calls = [
  ['f(INT64)', [0, 105, 149], 'The types are the same, so no conversion is necessary.'],
  ['f(INT32)', [101, 105, 149], 'INT64 is the cheapest type that holds every INT32.'],
  ['f(FLOAT)', [null, 105, 149], 'INT64 is not possible, because it loses the fraction.'],
  ['f(DATE)', [null, null, 149], 'A date is not a number, but the binder can convert almost every type to text. For this reason, upper() accepts a date.'],
  ['f(BLOB)', [null, null, null], 'No version accepts this type, so the binder reports an error. Raw bytes are one of the few types that the binder does not convert to text.']
];
choices($('call'), calls.map(c => c[0]), i => {
  const costs = calls[i][1], best = Math.min(...costs.filter(c => c !== null));
  $('cost').textContent = '';
  const head = el('tr', {}, $('cost'));
  ['Version', 'Cost', ''].forEach(t => el('th', { textContent: t }, head));
  versions.forEach((v, j) => {
    const row = el('tr', {}, $('cost'));
    el('td', { textContent: 'f(' + v + ')' }, row);
    el('td', { textContent: costs[j] === null ? 'not permitted' : costs[j] }, row);
    el('td', { textContent: costs[j] !== null && costs[j] === best ? 'chosen' : '' }, row);
  });
  $('costText').textContent = calls[i][2];
});

/* aggregate states */
const states = [
  ['1. Initialize', [[0, 0], [0, 0], ['', '']], 'Every thread starts with an empty state.'],
  ['2. Update', [[30, 2], [60, 1], ['', '']], 'Each thread adds its rows. It skips the NULL and does not count it.'],
  ['3. Combine', [[30, 2], [60, 1], [90, 3]], 'One thread adds the two states. No thread needs the rows of another thread.'],
  ['4. Finalize', [[30, 2], [60, 1], [90, 3]], 'The engine computes the result from the state: 90 / 3 = 30.']
];
choices($('agg'), states.map(s => s[0]), i => {
  states[i][1].forEach((s, j) => {
    $('s' + (j + 1)).textContent = s[0];
    $('c' + (j + 1)).textContent = s[1];
  });
  $('aggText').textContent = states[i][2];
});
