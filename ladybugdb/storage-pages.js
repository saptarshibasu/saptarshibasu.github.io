/* storage levels */
const levels = [
  ['Node table', ['group 0', 'group 1', 'group 2'], 'Rows are split into node groups of 2^17 = 131,072 rows by default.'],
  ['Node group', ['name chunk', 'age chunk'], 'One column chunk per column: storage is columnar.'],
  ['Column chunk', ['segment 0', 'segment 1'], 'A chunk is made of segments, each with its own compression metadata.'],
  ['Segment', [], 'A segment holds values from one column chunk. It can have several parts: the values, their NULL flags and, for strings, indexes, offsets and character bytes. Each part gets its own contiguous run of pages (4 KB by default), recorded as a start page and a page count. So a segment is not one page, and rewriting it can cost many pages.']
];
const segmentRuns = [
  ['Large part: starts at page 40, 4 pages', ['page 40', 'page 41', 'page 42', 'page 43'], 'A segment is split once all its parts together pass 256 KB by default (64 pages). Some complex types have a larger minimum size and can exceed that.'],
  ['Small part: starts at page 44, 1 page', ['page 44'], 'Little data may need only one page. It need not follow the large part.'],
  ['Constant part: 0 pages', ['no page'], 'Every value is the same, so it is kept in the metadata.']
];
const relLevels = [
  ['Relationship table', ['FORWARD', 'BACKWARD'], 'Edges are stored once per direction: FORWARD is grouped by source node, BACKWARD by destination node.'],
  ['CSR node group', ['end chunk', 'length chunk', 'neighbor chunk', 'edge ID chunk', 'property chunk'], 'One group holds the edges of 131,072 nodes (source nodes for FORWARD, destination nodes for BACKWARD): end and length have one entry per node, the other chunks one per edge plus free slots.'],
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
  ['Constant', 'Constant', ['7', '7', '7', '7'], ['metadata: CONSTANT', 'value 7', '4 values', '0 pages'], 'All values are identical, so no value is written to any page. The segment\'s metadata, stored with the other metadata in the data file, records the method, the value and the count. A reader checks the method first: for CONSTANT it skips the page read and fills its result with 7.'],
  ['Integer bit-packing', 'Int', ['1000', '1003', '1001', '1007'], ['base 1000', '0', '3', '1', '7'], 'Stores a base value once, then each difference in as few bits as possible (3 here). Falls back to uncompressed if it would save no bits.'],
  ['Boolean bit-packing', 'Bool', ['true', 'false', 'true', 'true'], ['1', '0', '1', '1'], 'One bit per value.'],
  ['ALP', 'ALP', ['1.5', '2.25', '3.75'], ['×100', '150', '225', '375'], 'Turns decimals into integers, then bit-packs them. Values that do not convert exactly are kept aside as exceptions; with too many, the segment stays uncompressed.'],
  ['Dictionary', 'Dict', ['NY', 'LA', 'NY', 'NY'], ['dictionary: NY, LA', '0', '1', '0', '0'], 'For strings. When a segment is built, each distinct string is stored once and every row holds an index into the dictionary. Updating strings in place appends each new one without looking for a copy, so duplicates can build up.'],
  ['Uncompressed', 'None', ['a', 'b', 'c'], ['a', 'b', 'c'], 'Values are written as they are.']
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
  $('bitsText').textContent = `Values 0 to ${max.toLocaleString()} need ${width} bits each instead of 64 for INT64, about ${(64 / width).toFixed(1)}x smaller (ignoring metadata).`;
}
$('bits').oninput = pack;
pack();
