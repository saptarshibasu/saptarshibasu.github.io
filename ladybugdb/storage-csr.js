/* CSR: end + length, with free slots at the end of each region of 2 nodes */
const csrStates = [
  {name: '1. Bulk load', ends: [3, 5, 7, 9], lengths: [3, 1, 2, 1], nbrs: [1, 2, 3, 2, null, 0, 3, 0, null],
    file: [true, true, true, false],
    note: 'This is a load into an empty group, outside a manual transaction. Such a load fills each region to about 80%. Region 0 has 4 relationships in 5 slots. Region 1 has 3 relationships in 4 slots.'},
  {name: '2. Add Carol → Bob', ends: [3, 5, 8, 9], lengths: [3, 1, 3, 1], nbrs: [1, 2, 3, 2, null, 0, 3, 1, 0],
    file: [true, false, true, false],
    note: "The new relationship fits in region 1. The list of Carol grows into position 7, and the list of Dan moves right into the free slot. Region 0 does not change."},
  {name: '3. Add Dan → Carol', ends: [3, 5, 8, 12], lengths: [3, 1, 3, 2], nbrs: [1, 2, 3, 2, null, 0, 3, 1, 0, 2, null, null],
    file: [true, true, true, false],
    note: 'Region 1 is full, and the whole group would be more than 80% full. The engine writes the group again with new free slots, and the array grows from 9 to 12.'}
];
let csrState = 0, csrNode = 0;
const owner = (ends, lengths, pos) => lengths.findIndex((len, i) => {
  const start = i ? ends[i - 1] : 0;
  return pos >= start && pos < start + len;
});
function drawCsr() {
  const {ends, lengths, nbrs, note, file} = csrStates[csrState], n = csrNode;
  const prev = csrStates[csrState - 1];
  const start = n ? ends[n - 1] : 0, stop = start + lengths[n];
  const cell = (box, v, i, label, hi, changed) => el('div', {
    className: 'cell' + (hi ? ' hi' : v === null ? ' dim' : '') + (changed ? ' chg' : ''),
    innerHTML: `${v === null ? '–' : v}<small>[${i}]${label ? ' ' + label : ''}</small>`
  }, box);
  [['ends', ends, 'ends', n - 1], ['lengths', lengths, 'lengths', n]].forEach(([id, values, key, hi]) => {
    $(id).innerHTML = '';
    values.forEach((v, i) => cell($(id), v, i, people[i][0], i === hi, prev && prev[key][i] !== v));
  });
  $('neighbors').innerHTML = '';
  [[0, 0, ends[1]], [1, ends[1], ends[3]]].forEach(([r, from, to]) => {
    const region = el('div', {className: 'region'}, $('neighbors'));
    el('div', {className: 'mute', textContent: `region ${r}: ${lengths[2 * r] + lengths[2 * r + 1]} of ${to - from} slots used`}, region);
    const cells = el('div', {className: 'cells'}, region);
    for (let i = from; i < to; i++) {
      const who = owner(ends, lengths, i);
      cell(cells, nbrs[i], i, who < 0 ? 'free' : people[who][0], i >= start && i < stop, prev && prev.nbrs[i] !== nbrs[i]);
    }
  });
  $('file').innerHTML = '';
  ['group 0: end + length', 'group 0: region 0', 'group 0: region 1', 'group 1 (unchanged)'].forEach((name, i) =>
    el('div', {className: 'cell' + (file[i] ? ' hi' : ' dim'), textContent: name}, $('file')));
  $('csrNote').textContent = note;
  const from = n ? `end[${n - 1}] = ${start}` : '0 (first node)';
  $('csrText').textContent = `Node ${n} (${people[n][0]}): start = ${from}, length = ${lengths[n]}, so it reads positions [${start}, ${stop}): ${nbrs.slice(start, stop).map(i => people[i][0]).join(', ')}.`;
  drawPeople($('csrGraph'), n, i => $('csrPick').children[i].click(), true, follows.concat([[2, 1], [3, 2]].slice(0, csrState)));
}
choices($('csrPick'), people.map((p, i) => `${i}: ${p[0]}`), i => { csrNode = i; drawCsr(); });
choices($('csrState'), csrStates.map(x => x.name), i => { csrState = i; drawCsr(); });
