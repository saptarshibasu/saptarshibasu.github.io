/* the path of eight orders through two streams. hashed is the stream that the hash gave each city in a real run */
const hashed = {Berlin: 0, Paris: 0, Rome: 1};
const turn = n => Math.floor(n / 2) % 2;
function sums(rows) {
  const total = {};
  rows.forEach(([, city, amount]) => { total[city] = (total[city] || 0) + amount; });
  return Object.entries(total);
}
const inTurn = [0, 1].map(s => orders.filter((r, n) => turn(n) === s));
const partial = inTurn.map(sums);
const moved = [0, 1].map(s => partial.flatMap((list, from) => list.filter(([city]) => hashed[city] === s).map(([city, sum]) => [from, city, sum])));
const fig = steps($('figure'), {
  names: ['Next: round robin', 'Next: add', 'Show me', 'Next: final totals'],
  guess: {
    at: 2,
    answers: [
      ['One thread adds all orders again', '<b>No.</b> The first sums are correct for a part of the orders. The engine adds these sums and does not start again.'],
      ['It moves both sums to one stream', '<b>✓ Yes.</b> The hash of the city gives the stream. That stream can then add the two sums.'],
      ['Your program adds them', '<b>No.</b> The query must return one row for each city, so the engine adds them.']
    ],
    shown: 'It moves both sums to one stream. The hash of the city gives the stream.'
  },
  draw: i => {
    streams.innerHTML = '';
    if (!i) return lane('The file', orders.map((r, n) => [r[1], r[2], n % 2 ? '' : `batch ${n / 2 + 1}`]), '', 'one stream');
    [0, 1].forEach(s => {
      if (i === 1) lane(`Stream ${s}`, inTurn[s].map(r => [r[1], r[2]]), '', 'orders');
      if (i === 2) lane(`Stream ${s}`, partial[s], ' on', 'sums of this stream');
      if (i === 3) lane(`Stream ${s}`, moved[s].map(([from, city, sum]) => [city, sum, `from stream ${from}`]), '', 'sums that arrived', n => moved[s][n][0] !== s);
      if (i === 4) lane(`Stream ${s}`, sums(moved[s]), ' on', 'final totals');
    });
  }
});
const streams = el('div', {}, fig.picture);
fig.picture.style.minHeight = '180px';
// one stream: its name, and a cell for each value
function lane(name, values, mark, note, changed = () => false) {
  el('p', {className: 'label', innerHTML: `<b>${name}:</b> ${note}`}, streams);
  const row = el('div', {className: 'cells'}, streams);
  values.forEach(([city, amount, extra], n) => el('div', {className: 'cell' + mark + (changed(n) ? ' changed' : ''),
    innerHTML: `<b>${city}</b> ${amount}` + (extra === undefined ? '' : `<small>${extra || '&nbsp;'}</small>`)}, row));
}
fig.show(0);

ask($('check1'), [
  ['Yes', 'The hash of Paris is always the same number. All sums for Paris go to one stream.'],
  ['No', 'The hash of Paris is always the same number. All sums for Paris go to one stream.', true]
]);
ask($('check2'), [
  ['All four streams get the same number of rows', 'The hash of Berlin is always the same, so its orders cannot go to four streams.'],
  ['One stream does most of the work', 'All orders from Berlin go to one stream, and the other streams wait. DataFusion does not divide the rows of one value.', true],
  ['The query fails', 'The result is correct. The query is only slower, because one stream has most of the work.']
]);

/* rows to streams */
const place = {Berlin: 1, Paris: 3, Rome: 0};
const ways = [
  ['Round robin', i => Math.floor(i / 2) % 4, 'RoundRobinBatch(4): each batch goes to the next stream. This is cheap, because the engine copies no rows. The engine uses it when one stream reads a file, to give more streams to the next operators.'],
  ['Hash', i => place[orders[i][1]], 'Hash([city], 4): the hash of the city selects the stream. All rows of one city are together, so each stream can finish its groups alone. One stream is empty here, because there are only 3 cities.'],
  ['Range', i => Math.floor(i / 2), 'Range on order_id: each stream has the values between two limits. The engine uses this only if the source says that its data has these ranges.'],
  ['One', () => 0, 'All rows are in one stream. The last step needs this, for example to return one sorted result.']
];
choices($('ways'), ways.map(w => w[0]), i => {
  $('lanes').innerHTML = '';
  for (let p = 0; p < (i === 3 ? 1 : 4); p++) {
    const lane = el('div', {className: 'lane'}, $('lanes'));
    el('b', {textContent: `Stream ${p}`}, lane);
    const row = el('div', {className: 'row'}, lane);
    const mine = orders.filter((r, n) => ways[i][1](n) === p);
    mine.forEach(r => el('span', {className: 'box', textContent: `${r[0]} ${r[1]}`}, row));
    if (!mine.length) el('span', {className: 'mute', textContent: 'empty'}, row);
  }
  $('wayText').textContent = ways[i][2];
});

/* folder pruning */
const folders = [['2024', '01'], ['2024', '02'], ['2025', '01']];
const filters = [
  ['no filter', () => true, 'The query reads all three files.'],
  ["year = '2024' AND month = '02'", ([y, m]) => y === '2024' && m === '02', 'One file remains. The folder names answer the filter completely, so the plan has no FilterExec.'],
  ["month = '01'", ([, m]) => m === '01', 'The filter does not give the first folder name. The engine lists all folders and then keeps two files.'],
  ['amount > 20', () => true, 'No folder name contains amount. The engine opens all files and uses the Parquet statistics to skip data.']
];
choices($('filters'), filters.map(f => f[0]), i => {
  $('folders').innerHTML = '';
  folders.forEach(f => {
    const t = el('div', {className: 'tree'}, $('folders')), on = filters[i][1](f);
    el('span', {className: 'box' + (on ? ' hi' : ''), textContent: `year=${f[0]}/month=${f[1]}/`}, t);
    el('span', {className: 'mute', textContent: on ? ' read' : ' skipped'}, t);
  });
  $('folderText').textContent = filters[i][2];
});
