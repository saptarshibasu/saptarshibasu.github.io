/* a search for id 93: the rows of the table above, the slots of the index below. Slot = id modulo 4 */
const rows = [[40, 'Alice'], [17, 'Bob'], [93, 'Carol'], [62, 'Dan']];
const wanted = 93;
const notes = ['Which row has the id 93?', 'The engine compares four ids', '93 ÷ 4 = 23, remainder 1', '93 is in row 2', 'One slot and one row were sufficient'];
const fig = steps($('figure'), {
  names: ['Next: without an index', 'Next: with an index', 'Show me', 'Next: read the row'],
  notes: {3: 'The number of the row. With it, the engine reads the correct row of the table.'},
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

