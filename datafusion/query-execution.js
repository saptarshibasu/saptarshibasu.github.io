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
  notes: {4: 'None. Limit has its two rows, so it does not ask again. Without a request, Scan does nothing.'},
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

