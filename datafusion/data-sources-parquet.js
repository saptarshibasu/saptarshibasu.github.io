/* the ten row groups of big.parquet, with the real smallest and largest text of the column k */
const number = n => n.toLocaleString('en-US');
const ids = [...Array(10)].map((x, g) => [number(g * 100000 + 1), number((g + 1) * 100000)]);
const texts = [['k1', 'k999949'], ['k10', 'k999954'], ['k100017', 'k999960'], ['k100023', 'k999966'], ['k100029', 'k999971'],
  ['k100034', 'k999977'], ['k1000', 'k999983'], ['k100', 'k999988'], ['k100000', 'k999994'], ['k0', 'k999999']];
// the pages of the column id in group 3: 20,480 rows each, and the rest
const pages = [0, 1, 2, 3, 4].map(p => [number(200001 + p * 20480), number(Math.min(300000, 200000 + (p + 1) * 20480))]);
const fig = steps($('figure'), {
  names: ['Next: a filter', 'Next: the pages', 'Next: another filter', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['Nine, because one row matches', '<b>No.</b> The engine does not know yet where this row is. In each group, <code>k7919</code> is between the smallest and the largest value.'],
      ['None', '<b>✓ Yes.</b> In each group, <code>k7919</code> is between the smallest and the largest value. Each group can hold it.'],
      ['All ten', '<b>No.</b> The query would then lose the row that matches. The engine skips a group only if no row can match.']
    ],
    shown: 'None. In each group, <code>k7919</code> is between the smallest and the largest value.'
  },
  draw: i => {
    groups.innerHTML = '';
    const text = i > 2;
    parts(`<b>Row groups</b> with the smallest and largest <code>${text ? 'k' : 'id'}</code>`, 'group', text ? texts : ids,
      n => i === 4 || ((i === 1 || i === 2) && n === 2) ? ' on' : i === 1 || i === 2 ? ' free' : '');
    if (i === 2) parts('<b>The five pages</b> of the column <code>id</code> in group 3', 'page', pages, n => n === 2 ? ' on' : ' free');
    if (i && i !== 3) el('p', {className: 'label', textContent: i === 4 ? 'Marked: the engine cannot skip it' : 'Marked: can hold a match. Dashed: skipped'}, groups);
  }
});
const groups = el('div', {}, fig.picture);
fig.picture.style.minHeight = '330px';
function parts(title, name, values, mark) {
  el('p', {className: 'label', innerHTML: title}, groups);
  const row = el('div', {className: 'cells fifths'}, groups);
  values.forEach(([low, high], n) => el('div', {className: 'cell' + mark(n), innerHTML: `<b>${name} ${n + 1}</b><small>${low}</small><small>to ${high}</small>`}, row));
}
fig.show(0);

ask($('check1'), [
  ['Yes', 'An amount can be 30 or 40, and these pass the filter. The engine must read the group.'],
  ['No', 'The largest amount is 40, so there can be a match. The engine must read the group.', true],
  ['Only the rows of 20 or less', 'The two values do not show which rows are small. The engine reads the group, and the filter then tests each row.']
]);
ask($('check2'), [
  ['Create an index on city', 'DataFusion has no indexes. It uses the values that are in the file.'],
  ['Sort the file by city', 'Equal cities are then in the same row groups. The engine can skip the other groups.', true],
  ['Write all rows in one row group', 'One group holds all cities, so the engine cannot skip it. Smaller parts are better for this.']
]);

/* byte map of orders.parquet */
const bytes = [
  ['0 to 3: PAR1', 'Four letters that mark the file type.'],
  ['4 to 95: column order_id', 'A dictionary page at 4 holds the different values. A data page at 59 holds 8 references to the dictionary. Both use zstd compression.'],
  ['96 to 181: column city', 'Dictionary at 96: Berlin, Paris, Rome. Data page at 146: 0 1 0 2 1 2 0 1. Each number has 2 bits before compression.'],
  ['182 to 273: column amount', 'Dictionary at 182, data page at 237.'],
  ['274 to 391: page index', 'For each page the index gives the position, minimum, maximum and number of NULLs. Here every column has one page.'],
  ['392 to 1145: footer', 'Column names and types, and the Arrow schema. For each column chunk it gives the position, size, encoding, minimum and maximum.'],
  ['1146 to 1153: footer size, PAR1', 'A reader starts here. The size, 754, gives the start of the footer.']
];
choices($('bytes'), bytes.map(b => b[0]), i => { $('byteText').textContent = bytes[i][1]; });

/* measured skipping: [filter, steps [label, read, of], bytes read, text] */
const preds = [
  ['id BETWEEN 250001 AND 250010', [['Files', 1, 1], ['Row groups, by statistics', 1, 10], ['Pages, by page index', 1, 5]], '293 KB read',
    'id increases through the file, so the statistics exclude most parts. One page of 50 remains, with 20,480 rows. FilterExec then finds the 10 rows.'],
  ["k = 'k7919'", [['Files', 1, 1], ['Row groups, by statistics', 10, 10], ['Row groups, by bloom filter', 1, 10], ['Pages, by page index', 5, 5]], '1,910 KB read',
    'k is in random order, so every row group can hold the value. The bloom filter proves that 9 of them do not have it.'],
  ['v = 5000', [['Files', 0, 1]], 'nothing read',
    'v has values from 0 to 999. The statistics of the whole file already exclude 5000.']
];
choices($('preds'), preds.map(p => p[0]), i => {
  $('funnel').innerHTML = '';
  preds[i][1].forEach(([label, read, of]) => {
    el('p', {textContent: `${label}: ${read} of ${of}`}, $('funnel'));
    const row = el('div', {className: 'cells'}, $('funnel'));
    for (let n = 0; n < of; n++) el('div', {className: 'cell' + (n < read ? ' hi' : ' dim'), textContent: n < read ? 'read' : 'skip'}, row);
  });
  $('predText').textContent = `${preds[i][2]}. ${preds[i][3]}`;
});
