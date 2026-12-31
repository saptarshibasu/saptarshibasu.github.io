/* a search for id 93: the rows of the table above, the slots of the index below. Slot = id modulo 4 */
const rows = [[40, 'Alice'], [17, 'Bob'], [93, 'Carol'], [62, 'Dan']];
const wanted = 93;
const notes = ['Which row has the id 93?', 'The engine compares four ids', '93 ÷ 4 = 23, remainder 1', '93 is in row 2', 'One slot and one row were sufficient'];
const fig = steps($('figure'), {
  names: ['Next: without an index', 'Next: with an index', 'Show me', 'Next: read the row'],
  guess: {
    at: 2,
    answers: [
      ['All data of the person', '<b>No.</b> The data is only in the table. The slot holds the number of the row, so the index stays small.'],
      ['The number of the row', '<b>✓ Yes.</b> With this number, the engine reads the correct row of the table.'],
      ['The id of the next person', '<b>No.</b> A hash index has no order of ids. The slot holds the number of the row.']
    ],
    shown: 'The number of the row. With it, the engine reads the correct row of the table.'
  },
  draw: i => {
    slots.innerHTML = table.innerHTML = '';
    // the index is not used in the first two steps
    indexPart.style.visibility = i < 2 ? 'hidden' : '';
    for (let s = 0; s < 4; s++) {
      const entries = rows.map(([id], r) => [id, r]).filter(([id]) => id % 4 === s);
      el('div', {
        className: 'cell' + (i > 1 && s === wanted % 4 ? ' on' : entries.length ? '' : ' free'),
        innerHTML: `<small>slot ${s}</small>` + (entries.map(([id, r]) => `<b>${id}</b><small>${i > 2 ? 'row ' + r : '?'}</small>`).join('') || 'empty')
      }, slots);
    }
    rows.forEach(([id, name], r) => el('div', {
      className: 'cell' + (i === 1 || i === 4 && id === wanted ? ' on' : ''),
      innerHTML: `<small>row ${r}</small><b>${id}</b><small>${name}</small>`
    }, table));
    note.textContent = notes[i];
  }
});
el('p', {className: 'label', innerHTML: '<b>Table Person</b>: id and name'}, fig.picture);
const table = el('div', {className: 'cells fourths'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
const indexPart = el('div', {}, fig.picture);
el('p', {className: 'label', innerHTML: '<b>Index</b> on the id (simplified)'}, indexPart);
const slots = el('div', {className: 'cells fourths'}, indexPart);
fig.show(0);

ask($('check1'), [
  ['It uses the index', 'The index knows only the values of <code>id</code>. It has no names.'],
  ['It scans the table', 'No index has the names, so the engine compares the name in each row. You can create an ART index on <code>name</code>.', true],
  ['It gives an error', 'Each query works without an index. The engine then scans the table and applies the filter.']
]);
ask($('check2'), [
  ['The engine removes it at commit', 'The entry stays. Row versions hide the deleted row, and a later checkpoint removes the entry.'],
  ['It stays, and a checkpoint removes it later', 'Until then, a search finds the entry, but row versions hide the row. An open reader can still need it.', true],
  ['It stays for all time', 'A checkpoint removes the entries of deleted rows.']
]);
