/* the four places that can hold the new row. In each step: which of them have it */
const places = ['Private memory', 'Log file', 'Table in memory', 'Data file'];
const held = [[0], [], [1, 2], [3]];
const fig = steps($('figure'), {
  names: ['Next: commit', 'Show me', 'Next: checkpoint'],
  guess: {
    at: 1,
    answers: [
      ['The data file', '<b>No, not yet.</b> The commit writes to the log. A later checkpoint writes to the data file.'],
      ['The log and the table in memory', '<b>✓ Yes.</b> The log is on the disk, so the change is safe. Readers use the table in memory.'],
      ['Only the log', '<b>No, there is one more place.</b> Readers do not search the log. The commit also adds the row to the table in memory.']
    ],
    shown: 'The log is on the disk, so the change is safe. Readers use the table in memory.'
  },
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
el('p', {className: 'label', textContent: 'Simplified: an insert of one node. The transaction also has a private log.'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['Yes, from the log', 'The records of a transaction reach the shared log only at commit.'],
  ['No', 'The row was only in private memory. Nothing on the disk has it.', true],
  ['Yes, from the data file', 'Only a checkpoint writes the row there, and only after the commit.']
]);
ask($('check2'), [
  ['Yes, by one row', 'The other nodes cannot move, because relationships refer to their positions.'],
  ['No', 'The row stays, with a delete mark. The pages become free only if every node of the node group is deleted.', true]
]);

/* path of a change */
const kinds = {
  'Insert a node': ['The row goes into the private LocalStorage of the transaction. The engine compares its primary key with the keys of the table and of its other new rows.', 'The engine adds the row to the last node group in memory, and the row gets its final position. The indexes get its primary key.', 'The engine compresses the rows in memory and writes them to pages.'],
  'Insert a relationship': ['The row goes into LocalStorage once, with an index for each direction.', 'The engine copies the row to the forward table and the backward table in memory. Each table adds it to the list of its node.', 'The engine writes each changed CSR region again, with the new neighbors.'],
  'Update a property': ['UpdateInfo holds the new value, next to the column. Other readers still see the old value. If this transaction inserted the row, the value changes in LocalStorage.', 'The new value gets the commit timestamp and becomes visible.', 'If the new value fits the compression of its segment, the engine changes the segment on its page. If it does not fit, the engine writes the segment to new pages.'],
  'Delete': ['The row gets a delete version with the ID of this transaction. If this transaction inserted the row, the engine removes it from LocalStorage.', 'The delete version changes to the commit timestamp.', 'The engine saves the delete mark. The box about space explains it.']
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
