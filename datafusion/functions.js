/* one expression, one part after the other, for the first four orders */
const batch = orders.slice(0, 4), twice = batch.map(order => order[2] * 2);
const fig = steps($('figure'), {
  names: ['Next: the parts', 'Next: multiply', 'Show me', 'Next: compare'],
  guess: {
    at: 2,
    answers: [
      ['Four times, once for each row', '<b>No.</b> The multiplication gets the whole column in one call. The loop over the rows is inside the call.'],
      ['Once', '<b>✓ Yes.</b> The multiplication gets the whole column. The loop over the rows is inside the call.'],
      ['Never, it compiles the query first', '<b>No.</b> DataFusion does not compile an expression to machine code. It calls the multiplication, but only once for the batch.']
    ],
    shown: 'Once. The multiplication gets the whole column. The loop over the rows is inside the call.'
  },
  draw: i => {
    picture.innerHTML = '';
    const row = (name, values, mark = () => '') => {
      el('p', {className: 'label', innerHTML: `<b>${name}</b>`}, picture);
      const cells = el('div', {className: 'cells'}, picture);
      values.forEach(value => el('div', {className: 'cell' + mark(value), textContent: value}, cells));
    };
    row('amount', batch.map(order => order[2]), () => i === 1 ? ' on' : '');
    row('2', i ? ['2'] : ['not used yet'], () => i ? i === 1 ? ' on' : '' : ' free');
    row('amount * 2', i < 3 ? batch.map(() => '?') : twice, () => i < 3 ? ' free' : i === 3 ? ' changed' : '');
    row('amount * 2 &gt; 60', i < 4 ? batch.map(() => '?') : twice.map(value => String(value > 60)),
      value => i < 4 ? ' free' : value === 'true' ? ' changed on' : ' changed');
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '280px';
fig.show(0);

ask($('check1'), [
  ['8,192', 'A constant is one single value that counts for every row. The engine does not copy it.'],
  ['None', 'The constant stays one single value, and it counts for every row.', true]
]);
ask($('check2'), [
  ['Two calls', 'One call multiplies the column, and one call compares the result with 60.', true],
  ['One call for each row', 'A call works on the whole batch. The expression has two operations, so it needs two calls.'],
  ['One call', 'Each operation is a part of the tree and has its own call: one multiplies, and one compares.']
]);

/* NULL results, all from the real engine */
const nulls = [
  ['1 + NULL', 'NULL', 'A calculation with an unknown value gives an unknown value.'],
  ['NULL = NULL', 'NULL', 'It is not known if two unknown values are equal. A join on = never matches NULLs.'],
  ['NULL IS NOT DISTINCT FROM NULL', 'true', 'This comparison treats NULL as an ordinary value.'],
  ['NULL AND false', 'false', 'The result is false for every possible value of NULL.'],
  ['1 NOT IN (2, NULL)', 'NULL', 'The unknown value can be 1. WHERE removes such a row.'],
  ["'a' || NULL", 'NULL', 'The operator uses the same rule as a calculation.'],
  ["concat('a', NULL)", 'a', 'The function skips NULLs.'],
  ['count(*), count(x), sum(x) over 1, NULL, 3', '3, 2, 4', 'count(*) counts rows. Other aggregates skip NULLs. sum of no rows is NULL.'],
  ['ORDER BY x', '1, 3, NULL', 'NULL is the largest value in the sort order. With ASC it is last, and with DESC it is first.']
];
choices($('nulls'), nulls.map(n => n[0]), i => {
  $('nullOut').textContent = nulls[i][1];
  $('nullText').textContent = nulls[i][2];
});
