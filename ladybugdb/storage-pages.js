/* the figure: a column of 300,000 ids. Each step: label, cells [name, about, class], note */
const parts = [
  ['The column id', [['300,000 ids', '0 to 299,999']], 'One column, before the engine cuts it'],
  ['The column id, in node groups', [['group 0', '131,072 ids', 'changed'], ['group 1', '131,072 ids', 'changed'], ['group 2', '37,856 ids', 'changed']], '131,072 + 131,072 + 37,856 = 300,000'],
  ['The ids of node group 0, in segments', [['segment 0', '121,600 ids', 'changed'], ['segment 1', '9,472 ids', 'changed']], '121,600 + 9,472 = 131,072'],
  ['Segment 0, in memory', [['id 0', '8 bytes'], ['id 1', '8 bytes'], ['…', ''], ['id 121,599', '8 bytes']], '121,600 ids, 8 bytes each'],
  ['Segment 0, in the file', [['page 1', 'ids 0 to 1,926'], ['page 2', 'ids 1,927 to 3,853'], ['…', ''], ['page 64', 'the last 199 ids']], '1,927 ids in each page, 17 bits each'],
  ['Segment 0, in the file', [['page 1', 'ids 0 to 1,926'], ['…', ''], ['page 52', 'ids 98,277 to 100,203', 'on'], ['…', ''], ['page 64', 'the last 199 ids']], 'Page 1 + 51 = page 52, position 1,723']
];
const fig = steps($('figure'), {
  names: ['Next: node groups', 'Next: segments', 'Next: one segment', 'Show me', 'Next: find a value'],
  guess: {
    at: 3,
    answers: [
      ['With 8 bytes for each id', '<b>No.</b> The file would have 238 pages for these ids. Most of the bits would be zero.'],
      ['With only the bits that the largest id needs', '<b>✓ Yes.</b> Each id gets the same small number of bits. The position of an id stays easy to calculate.'],
      ['Only the first id and the last id', '<b>No.</b> From these two, the engine cannot know which ids are between them. It omits the pages only if all values are equal.']
    ],
    shown: 'With only the bits that the largest id needs. Each id gets the same number of bits.'
  },
  draw: i => {
    const [name, list, text] = parts[i];
    title.innerHTML = `<b>${name}</b>`;
    row.innerHTML = '';
    list.forEach(([what, about, cls]) => el('div', {className: 'cell ' + (cls || ''), innerHTML: `<b>${what}</b><small>${about || '&nbsp;'}</small>`}, row));
    note.textContent = text;
  }
});
const title = el('p', {className: 'label'}, fig.picture);
const row = el('div', {className: 'cells'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
fig.picture.style.minHeight = '112px';
fig.show(0);

ask($('check1'), [
  ['0 pages', 'All values are equal, so the metadata holds the value 7 one time.', true],
  ['3 pages, one for each node group', 'If all values of a segment are equal, the engine writes no page. The metadata holds the value.'],
  ['586 pages, with 8 bytes for each value', 'That is the size without compression. Equal values need no page.']
]);
ask($('check2'), [
  ['Larger numbers need fewer bits', 'A larger number needs more bits. But the engine stores only the difference from a base value.'],
  ['The engine stores the difference from a base value', 'The metadata holds the base value. The differences here are smaller than 9,472, and 14 bits are sufficient.', true],
  ['The segment has fewer ids', 'The number of ids changes the number of pages. The bits for each id come from the values.']
]);

/* storage levels */
const levels = [
  ['Node table', ['group 0', 'group 1', 'group 2'], 'By default a node group has 2^17 = 131,072 rows.'],
  ['Node group', ['name chunk', 'age chunk'], 'There is one column chunk for each column, because storage is columnar.'],
  ['Column chunk', ['segment 0', 'segment 1'], 'A chunk consists of segments. Each segment has its own compression metadata.'],
  ['Segment', [], 'A segment holds values from one column chunk. It can have several parts: the values, their NULL flags and, for strings, indexes, offsets and character bytes. Each part has its own continuous range of pages (4 KB by default). The metadata records its start page and page count. A segment can have many pages, so a new write of the segment can write many pages.']
];
const segmentRuns = [
  ['Large part: starts at page 40, 4 pages', ['page 40', 'page 41', 'page 42', 'page 43'], 'The engine splits a segment when all its parts together have more than 256 KB by default (64 pages). Some complex types have a larger minimum size and can be larger than this.'],
  ['Small part: starts at page 44, 1 page', ['page 44'], 'A small amount of data can need only one page. This page does not have to follow the large part.'],
  ['Constant part: 0 pages', ['no page'], 'Every value is the same, so the metadata holds the value.']
];
const relLevels = [
  ['Relationship table', ['FORWARD', 'BACKWARD'], 'The engine stores relationships once for each direction. The FORWARD order is by source node, and the BACKWARD order is by destination node.'],
  ['CSR node group', ['end chunk', 'length chunk', 'neighbor chunk', 'relationship ID chunk', 'property chunk'], 'One group holds the relationships of 131,072 nodes. These are source nodes for FORWARD and destination nodes for BACKWARD. The end and length chunks have one entry for each node. The other chunks have one entry for each relationship, and free slots.'],
  levels[2],
  levels[3]
];
const showLevels = tables => choices($('levels'), tables.map(l => l[0]), i => {
  $('levelCells').innerHTML = '';
  tables[i][1].forEach(c => el('div', {className: 'cell', textContent: c}, $('levelCells')));
  if (tables[i][0] === 'Segment') segmentRuns.forEach(([title, pages, note]) => {
    const run = el('div', {className: 'run'}, $('levelCells'));
    el('b', {textContent: title}, run);
    const row = el('div', {className: 'cells'}, run);
    pages.forEach(t => el('div', {className: t === 'no page' ? 'cell dim' : 'cell', textContent: t}, row));
    el('span', {className: 'mute', textContent: note}, run);
  });
  $('levelText').textContent = tables[i][2];
});
choices($('kinds'), ['Node table', 'Relationship table'], k => { $('levels').innerHTML = ''; showLevels(k ? relLevels : levels); });
/* compression methods against data types */
const methods = [
  ['Constant', 'Constant', ['7', '7', '7', '7'], ['metadata: CONSTANT', 'value 7', '4 values', '0 pages'], 'All values are equal, so the engine writes no value to a page. The metadata of the segment records the method, the value and the count. It is in the data file with the other metadata. A reader checks the method first. For CONSTANT it reads no page and fills its result with 7.'],
  ['Integer bit-packing', 'Int', ['1000', '1003', '1001', '1007'], ['base 1000', '0', '3', '1', '7'], 'Stores a base value once, then each difference in as few bits as possible (3 here). If this saves no bits, the segment stays uncompressed.'],
  ['Boolean bit-packing', 'Bool', ['true', 'false', 'true', 'true'], ['1', '0', '1', '1'], 'One bit per value.'],
  ['ALP', 'ALP', ['1.5', '2.25', '3.75'], ['×100', '150', '225', '375'], 'Changes decimals into integers and then uses bit-packing. It stores values that do not convert exactly as exceptions. If there are too many exceptions, the segment stays uncompressed.'],
  ['Dictionary', 'Dict', ['NY', 'LA', 'NY', 'NY'], ['dictionary: NY, LA', '0', '1', '0', '0'], 'For strings. A new segment stores each different string once, and every row holds an index into the dictionary. An update of a segment on its pages adds each new string without a search for a copy. For this reason, the dictionary can get duplicates.'],
  ['Uncompressed', 'None', ['a', 'b', 'c'], ['a', 'b', 'c'], 'The engine writes the values without changes.']
];
const typeRows = [ // [type, indexes of the methods it can use]
  ['BOOL', [0, 2]],
  ['INT8–INT128, UINT8–UINT64', [0, 1, 5]],
  ['SERIAL, DATE, TIMESTAMP, DECIMAL, UUID, internal ID', [0, 1, 5]],
  ['FLOAT, DOUBLE', [0, 3, 5]],
  ['INTERVAL, UINT128', [5]],
  ['STRING, BLOB, JSON: values', [4]],
  ['STRING, BLOB, JSON: dictionary index and offsets', [0, 1, 5]],
  ['STRING, BLOB, JSON: character bytes', [0, 5]]
];
choices($('methods'), methods.map(m => m[0]), i => {
  const [, , before, after, text] = methods[i];
  [['methodBefore', before], ['methodAfter', after]].forEach(([id, values]) => {
    $(id).innerHTML = '';
    values.forEach(v => el('div', {className: 'cell', textContent: v}, $(id)));
  });
  $('methodText').textContent = text;
  $('matrix').innerHTML = `<tr><th>Data type</th>${methods.map((m, j) => `<th class="${j === i ? 'hi' : ''}">${m[1]}</th>`).join('')}</tr>` +
    typeRows.map(([type, ok]) => `<tr><td>${type}</td>${methods.map((m, j) => `<td class="${j === i ? 'hi' : ''}" aria-label="${ok.includes(j) ? 'yes' : 'no'}">${ok.includes(j) ? '●' : ''}</td>`).join('')}</tr>`).join('');
});
function pack() {
  const max = 2 ** $('bits').value - 1, width = +$('bits').value;
  $('bitsText').textContent = `Values 0 to ${max.toLocaleString()} need ${width} bits each. INT64 needs 64 bits, so this is about ${(64 / width).toFixed(1)}x smaller, without the metadata.`;
}
$('bits').oninput = pack;
pack();
