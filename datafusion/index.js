/* one table, one question, one answer */
const passes = ([, , amount]) => amount > 20;
const totals = {};
orders.filter(passes).forEach(([, city, amount]) => { totals[city] = (totals[city] || 0) + amount; });
const result = Object.entries(totals).sort((a, b) => b[1] - a[1]);
const fig = steps($('figure'), {
  names: ['Next: ask a question', 'Show me'],
  guess: {
    at: 1,
    answers: [
      ['Eight, one for each order', '<b>No.</b> <code>GROUP BY city</code> makes one row from all orders of a city.'],
      ['Five, one for each order above 20', '<b>No.</b> Five orders pass the filter. <code>GROUP BY city</code> then makes one row from all orders of a city.'],
      ['Three, one for each city', '<b>✓ Yes.</b> <code>GROUP BY city</code> makes one row from all orders of a city.']
    ],
    shown: '<code>GROUP BY city</code> makes one row from all orders of a city.'
  },
  draw: i => {
    table.innerHTML = side.innerHTML = '';
    el('p', {className: 'label', innerHTML: '<b>orders.parquet</b>'}, table);
    grid(el('div', {}, table), columns, orders, i === 2 ? {hi: (r, c) => c > 0 && passes(orders[r]), dim: (r, c) => c === 0 || !passes(orders[r])} : {});
    if (!i) return;
    el('p', {className: 'label', innerHTML: '<b>The query</b>'}, side);
    el('pre', {textContent: query}, side);
    if (i < 2) return;
    el('p', {className: 'label', innerHTML: '<b>The result</b>'}, side);
    grid(el('div', {}, side), ['city', 'total'], result, {hi: () => true});
  }
});
const panes = el('div', {className: 'panes'}, fig.picture);
const table = el('div', {}, panes), side = el('div', {}, panes);
fig.show(0);

ask($('check1'), [
  ['DataFusion', 'DataFusion has no users and no permissions. It plans and runs queries.'],
  ['Your program', 'DataFusion plans and runs queries. The program around it does all other work of a database.', true]
]);
ask($('check2'), [
  ['All three', 'The file stores each column separately, so the engine does not have to read <code>order_id</code>.'],
  ['Only amount', 'The engine also needs <code>city</code>, because the query wants one sum for each city.'],
  ['city and amount', 'The file stores each column separately, so the engine reads only these two.', true]
]);
