/* the file: page 0, four pages of ages (first 40), the metadata. The page numbers are an example */
const pages = [0, 40, 41, 42, 43, 90];
const known = [
  'Nothing yet',
  'Metadata: starts at page 90',
  'Person, group 0, age: starts at page 40, 4 pages, 2,000 values, no compression',
  'Person, group 0, age: starts at page 40, 4 pages, 2,000 values, no compression',
  'Row 1,000: page 40 + 1 = page 41, position 488'
];
const fig = steps($('figure'), {
  names: ['Next: open the database', 'Next: the metadata', 'Next: find the page', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['Page 40, the first page', '<b>No.</b> Page 40 holds only the rows 0 to 511.'],
      ['Page 41', '<b>✓ Yes.</b> Page 40 holds the rows 0 to 511, and page 41 holds the rows 512 to 1,023.'],
      ['All four, because it must search', '<b>No.</b> Each page holds the same number of ages, so a calculation gives the page.']
    ],
    shown: 'Page 41. Page 40 holds the rows 0 to 511, and page 41 holds the rows 512 to 1,023.'
  },
  draw: i => {
    file.innerHTML = '';
    // the page that the engine reads in this step
    const read = [-1, 0, 90, -1, 41][i];
    pages.forEach(page => {
      const what = page === 0 ? 'header' : page === 90 ? (i ? 'metadata' : '?') : i > 1 ? 'age' : '?';
      el('div', {className: 'cell' + (page === read ? ' on' : ''), innerHTML: `<b>page ${page}</b><small>${what}</small>`}, file);
    });
    fact.textContent = known[i];
  }
});
el('p', {className: 'label', innerHTML: '<b>Data file</b> (example, some pages only)'}, fig.picture);
const file = el('div', {className: 'cells'}, fig.picture);
el('p', {className: 'label', innerHTML: '<b>What the engine knows</b>'}, fig.picture);
const fact = el('p', {}, fig.picture);
fig.picture.style.minHeight = '170px';
fig.show(0);

ask($('check1'), [
  ['Ten, one for each table', 'The tables have no list of their own in the file. One area holds the entries of all tables.'],
  ['One', 'One area holds the entries of all tables, in the order of the tables. Page 0 says where it is.', true],
  ['None, page 0 has all entries', 'Page 0 is too small for them. It holds only the position of the metadata.']
]);
ask($('check2'), [
  ['The person is not in the pages', 'The place of a deleted node stays, because its position is its internal number.'],
  ['The metadata has a mark for the row', 'The metadata holds the delete status for each block of 2,048 rows. The place of the node stays.', true],
  ['The page has a mark next to the value', 'A data page holds only values. The delete status is in the metadata.']
]);
