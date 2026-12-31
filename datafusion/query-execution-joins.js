/* a join of four shops with the orders. Simplified: one order at a time, and row numbers from 0 */
const shops = ['Berlin', 'Paris', 'Berlin', 'Rome'], shopRows = {Berlin: 'rows 0 and 2', Paris: 'row 1', Rome: 'row 3'};
const fig = steps($('figure'), {
  names: ['Next: read the shops', 'Next: the hash table', 'Next: the orders', 'Next: the matches'],
  draw: i => {
    picture.innerHTML = '';
    const row = text => {
      el('p', {className: 'label', innerHTML: text}, picture);
      return el('div', {className: 'cells'}, picture);
    };
    const cell = (box, name, small, mark) => el('div', {className: 'cell' + mark, innerHTML: `<b>${name}</b><small>${small}</small>`}, box);
    const shopRow = row(`<b>shops</b>, ${i ? 'in memory' : 'not read yet'}`);
    shops.forEach((city, n) => cell(shopRow, city, `row ${n}`,
      !i ? ' free' : i === 1 ? ' changed' : i === 4 && city === 'Berlin' ? ' on' : ''));
    const table = row('<b>Hash table</b>, the shops of each city');
    Object.keys(shopRows).forEach(city => i < 2 ? cell(table, '?', 'empty', ' free')
      : cell(table, city, shopRows[city], i === 2 ? ' changed' : i === 4 && city === 'Berlin' ? ' on' : ''));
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
const entries = {Berlin: 'group 0', Paris: 'row 1', Rome: 'row 3'}, group = [0, 2];
choices($('probes'), ['Berlin', 'Rome', 'Oslo'], (i, city = ['Berlin', 'Rome', 'Oslo'][i]) => {
  const keys = Object.keys(entries), many = entries[city] === 'group 0';
  $('jmap').innerHTML = $('jrows').innerHTML = '';
  grid($('jmap'), ['key', 'entry'], keys.map(k => [k, entries[k]]), {hi: r => keys[r] === city});
  grid($('jrows'), ['group', 'row number'], group.map(r => [0, r]), {hi: () => many});
  $('jText').textContent = city in entries
    ? `${many ? 'The entry leads to group 0, so rows 0 and 2 match' : `The entry holds ${entries[city]}: one match`}. The join also compares the keys, because different keys can have the same hash.`
    : 'The hash table has no entry for this city, so there is no match.';
});
