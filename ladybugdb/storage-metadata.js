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
  notes: {4: 'Page 41. Page 40 holds the rows 0 to 511, and page 41 holds the rows 512 to 1,023.'},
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

