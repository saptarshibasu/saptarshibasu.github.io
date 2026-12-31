/* pulling batches through a limit */
const frames = [
  [0, null, 'The program asks GlobalLimitExec for a batch.'],
  [1, null, 'GlobalLimitExec has no rows, so it asks FilterExec.'],
  [2, null, 'FilterExec has no rows, so it asks DataSourceExec.'],
  [2, [0, 1, 2], 'DataSourceExec reads one batch of 3 rows and returns it.'],
  [1, [0, 2], 'FilterExec tests the whole amount column in one call and keeps 2 rows.'],
  [0, [0, 2], 'GlobalLimitExec has its 2 rows. It returns them and makes no more requests. The scan never reads rows 4 to 8.']
];
const names = ['GlobalLimitExec', 'FilterExec', 'DataSourceExec'];
let frame = 0;
function showFrame() {
  const [who, rows, text] = frames[frame];
  $('ops').innerHTML = '';
  names.forEach((n, i) => el('div', {className: 'cell' + (i === who ? ' hi' : ''), textContent: n}, $('ops')));
  $('batch').innerHTML = '';
  if (rows) grid($('batch'), columns, rows.map(i => orders[i]), {});
  $('pullText').textContent = text;
  $('pull').disabled = frame === frames.length - 1;
}
$('pull').onclick = () => { frame++; showFrame(); };
$('again').onclick = () => { frame = 0; showFrame(); };
showFrame();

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
