/* three operators, and where the rows are in each step */
const moments = [
  {notes: ['the program asks for 2 rows', 'waits', 'waits']},
  {notes: ['asks Filter', 'asks Scan', 'has a request']},
  {notes: ['waits for Filter', 'waits for Scan', 'returns a batch'], rows: [[], [], [0, 1, 2]]},
  {notes: ['has 2 rows', 'removed order 2', 'gave its batch to Filter'], rows: [[0, 2], [], []]},
  {notes: ['gives 2 rows to the program', 'no new request', 'no new request'], rows: [[0, 2], [], []]}
];
const fig = steps($('figure'), {
  names: ['Next: the request', 'Next: the first batch', 'Next: filter', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['All five other orders', '<b>No.</b> Scan works only after a request. Limit has its two rows, so it does not ask again.'],
      ['Three, the next batch', '<b>No.</b> Scan does not read the next batch before a request. Limit has its two rows, so it does not ask again.'],
      ['None', '<b>✓ Yes.</b> Limit has its two rows, so it does not ask again. Without a request, Scan does nothing.']
    ],
    shown: 'None. Limit has its two rows, so it does not ask again. Without a request, Scan does nothing.'
  },
  draw: i => {
    const {notes, rows = [[], [], []]} = moments[i];
    plan.innerHTML = '';
    ['Limit', 'Filter', 'Scan'].forEach((name, o) => {
      const lane = el('div', {className: 'lane'}, plan);
      el('b', {textContent: name}, lane);
      const line = el('div', {className: 'row'}, lane);
      rows[o].forEach(r => orderCell(line, orders[r], ' on'));
      el('span', {className: 'label', textContent: notes[o]}, line);
    });
    el('p', {className: 'label', innerHTML: '<b>The file.</b> ' + (i < 2 ? 'No orders read yet' : i < 4 ? 'Orders 1 to 3 are read' : 'Nobody requests the orders with a dashed edge')}, plan);
    const file = el('div', {className: 'cells'}, plan);
    orders.forEach((r, n) => orderCell(file, r, i > 1 && n < 3 ? ' on' : i === 4 ? ' free' : ''));
  }
});
const plan = el('div', {}, fig.picture);
fig.picture.style.minHeight = '216px';
fig.show(0);

ask($('check1'), [
  ['Two', 'The first two orders are not always the two smallest. The smallest amount can be in the last row.'],
  ['Three, one batch', 'The other batches can hold a smaller amount.'],
  ['All eight', 'The smallest amount can be in the last row. The sort must see all input before it returns a row.', true]
]);
ask($('check2'), [
  ['It returns two rows and stops', 'Limit has two rows and needs three. The file has more orders, so it asks again.'],
  ['It asks Filter again', 'Limit has two rows and needs three. Filter then asks Scan for the next batch.', true]
]);
