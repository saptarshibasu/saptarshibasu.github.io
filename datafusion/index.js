/* one table, one question, one answer */
const passes = ([, , amount]) => amount > 20;
const totals = {};
orders.filter(passes).forEach(([, city, amount]) => { totals[city] = (totals[city] || 0) + amount; });
const result = Object.entries(totals).sort((a, b) => b[1] - a[1]);
const fig = steps($('figure'), {
  names: ['Next: ask a question', 'Show me'],
  notes: {2: '<code>GROUP BY city</code> makes one row from all orders of a city.'},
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

