/* a join of four shops with the orders. Simplified: one order at a time, and row numbers from 0 */
const shops = ['Berlin', 'Paris', 'Berlin', 'Rome'], firstShop = {Berlin: 0, Paris: 1, Rome: 3}, nextShop = {0: 2};
const fig = steps($('figure'), {
  names: ['Next: read the shops', 'Next: the hash table', 'Next: the orders', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['All four', '<b>No.</b> The hash table leads to the shops in Berlin. The join does not read the shops in Paris and Rome.'],
      ['Only one', '<b>No.</b> The hash table has only the first shop in Berlin, but this shop has the number of the next one.'],
      ['Two', '<b>✓ Yes.</b> The hash table leads to the first shop in Berlin, and this shop leads to the second one.']
    ],
    shown: 'Two. The hash table leads to the first shop in Berlin, and this shop leads to the second one.'
  },
  draw: i => {
    picture.innerHTML = '';
    const row = text => {
      el('p', {className: 'label', innerHTML: text}, picture);
      return el('div', {className: 'cells'}, picture);
    };
    const cell = (box, name, small, mark) => el('div', {className: 'cell' + mark, innerHTML: `<b>${name}</b><small>${small}</small>`}, box);
    const shopRow = row(`<b>shops</b>, ${i ? 'in memory' : 'not read yet'}`);
    shops.forEach((city, n) => cell(shopRow, city, `row ${n}` + (i > 1 && n in nextShop ? `, next: ${nextShop[n]}` : ''),
      !i ? ' free' : i === 1 || i === 2 && n in nextShop ? ' changed' : i === 4 && city === 'Berlin' ? ' on' : ''));
    const table = row('<b>Hash table</b>, the first shop of each city');
    Object.keys(firstShop).forEach(city => i < 2 ? cell(table, '?', 'empty', ' free')
      : cell(table, city, `row ${firstShop[city]}`, i === 2 ? ' changed' : i === 4 && city === 'Berlin' ? ' on' : ''));
    const orderRow = row(`<b>orders</b>, ${i < 3 ? 'not read yet' : 'the first one arrives'}`);
    orders.slice(0, 4).forEach((order, n) => orderCell(orderRow, order, i > 2 && !n ? ' on' : ' free'));
    const result = row('<b>Result</b>');
    if (i < 4) return cell(result, 'no rows', 'yet', ' free');
    [0, 2].forEach(n => cell(result, 'order 1', `with shop row ${n}`, ' changed'));
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '340px';
fig.show(0);

ask($('check1'), [
  ['The table with 10 rows', 'The complete build side must be in memory. The planner chooses the smaller input.', true],
  ['The table with 1 million rows', 'The hash table would then need much more memory. The planner chooses the smaller input.']
]);
ask($('check2'), [
  ['It compares the order with every shop', 'This is not necessary. The hash of Oslo is not in the hash table, so there is no match.'],
  ['It finds no match in the hash table', 'The hash of Oslo is not there, so the join reads no shop.', true],
  ['It adds Oslo to the hash table', 'The hash table has only the cities of the shops. The join only searches it for each order.']
]);

/* group table */
let taken = 0;
function showGroups() {
  const keys = [], sums = [];
  let last = -1;
  orders.slice(0, taken).forEach(r => {
    let g = keys.indexOf(r[1]);
    if (g < 0) { g = keys.push(r[1]) - 1; sums.push(0); }
    sums[g] += r[2];
    last = g;
  });
  $('groups').innerHTML = '';
  if (taken) grid($('groups'), ['group number', 'key', 'sum'], keys.map((k, i) => [i, k, sums[i]]), {hi: i => i === last});
  $('groupText').textContent = taken ? `Row ${taken}: ${orders[taken - 1][1]}, ${orders[taken - 1][2]}. The hash of ${orders[taken - 1][1]} leads to group ${last}. The engine adds the amount at position ${last}.` : 'No rows yet.';
  $('addRow').disabled = taken === orders.length;
}
$('addRow').onclick = () => { taken++; showGroups(); };
$('clearRows').onclick = () => { taken = 0; showGroups(); };
showGroups();

/* hash join lookup; build side: 4 rows, two for Berlin */
const build = ['Berlin', 'Paris', 'Berlin', 'Rome'], heads = {Berlin: 1, Paris: 2, Rome: 4}, nexts = [3, 0, 0, 0];
choices($('probes'), ['Berlin', 'Rome', 'Oslo'], (i, city = ['Berlin', 'Rome', 'Oslo'][i]) => {
  const keys = Object.keys(heads), found = [];
  for (let n = heads[city] || 0; n; n = nexts[n - 1]) found.push(n - 1);
  $('jmap').innerHTML = $('jrows').innerHTML = '';
  grid($('jmap'), ['hash of', 'first row + 1'], keys.map(k => [k, heads[k]]), {hi: r => keys[r] === city});
  grid($('jrows'), ['row', 'city', 'next + 1'], build.map((c, r) => [r, c, nexts[r]]), {hi: r => found.includes(r)});
  $('jText').textContent = found.length
    ? `Start at row ${found[0]} and follow next until it is 0: ${found.length === 1 ? 'one match' : `rows ${found.join(' and ')} match`}. The join also compares the keys, because different keys can have the same hash.`
    : 'The hash is not in the map, so there is no match.';
});
