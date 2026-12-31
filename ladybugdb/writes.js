/* the four places that can hold the new row. In each step: which of them have it */
const places = ['Private memory', 'Log file', 'Table in memory', 'Data file'];
const held = [[0], [], [1, 2], [3]];
const fig = steps($('figure'), {
  names: ['Next: commit', 'Next: the log', 'Next: checkpoint'],
  draw: i => {
    rows.innerHTML = '';
    places.forEach((name, p) => {
      const lane = el('div', {className: 'lane'}, rows), has = held[i].includes(p);
      el('b', {textContent: name}, lane);
      el('div', {
        className: 'cell' + (has ? ' on changed' : ' free'),
        textContent: i === 1 ? '?' : has ? 'Eve' : 'no Eve'
      }, lane);
    });
  }
});
const rows = el('div', {}, fig.picture);
el('p', {className: 'label', textContent: 'Simplified: an insert of one node. The transaction first keeps its log records in private memory.'}, fig.picture);
fig.show(0);


/* path of a change */
const kinds = {
  'Insert a node': ['The row goes into LocalStorage, the private memory of the transaction for new rows. The engine compares its primary key with the keys of the table and of its other new rows.', 'The engine adds the row to the last node group in memory, and the row gets its final position. The indexes get its primary key.', 'The engine compresses the rows in memory and writes them to pages.'],
  'Insert a relationship': ['The row goes into LocalStorage, the private memory of the transaction, once. It has an index for each direction.', 'The engine copies the row to the forward table and the backward table in memory. Each table adds it to the list of its node.', 'The engine writes each changed region of the neighbor lists again, with the new neighbors.'],
  'Update a property': ['A list next to the column (UpdateInfo) holds the new value. Other readers still see the old value. If this transaction inserted the row, the value changes in its private memory (LocalStorage).', 'The new value gets the commit timestamp and becomes visible.', 'If the new value fits the compression of its segment, the engine changes the segment on its page. If it does not fit, the engine writes the segment to new pages.'],
  'Delete': ['The row gets a delete version with the ID of this transaction. If this transaction inserted the row, the engine removes it from its private memory (LocalStorage).', 'The delete version changes to the commit timestamp.', 'The engine saves the delete mark. The section about space explains it.']
};
choices($('kind'), Object.keys(kinds), i => {
  Object.values(kinds)[i].forEach((text, j) => { $('w' + j).textContent = text; });
});

/* COPY */
const copy = [
  ['1. Read in parallel', 'Threads read different parts of the files. Each thread fills its own node group in memory.'],
  ['2. Sort relationships', 'This step is only for relationships. The engine first divides the rows by the node group of their node, once for each direction.'],
  ['3. Write pages', 'The engine compresses a full node group and writes it to new pages. Nothing refers to these pages yet, so no other transaction sees them.'],
  ['4. Check keys', 'If the table has a hash index, the engine adds each key to it and finds duplicates immediately. If not, the engine sorts and compares the keys at the end.'],
  ['5. Commit and checkpoint', 'The rows are not in the log, so the commit usually runs a checkpoint. The checkpoint makes the new pages a part of the database.']
];
choices($('copySteps'), copy.map(c => c[0]), i => { $('copyText').textContent = copy[i][1]; });
