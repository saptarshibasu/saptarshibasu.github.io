/* a folder, what the engine stored about it, and what the query reads. Each step: files, stored list, files that the query reads */
const moments = [
  [['a', 'b'], ['a', 'b'], ['a', 'b']],
  [['a', 'b'], ['a', 'b'], ['a', 'b']],
  [['a', 'b', 'c'], ['a', 'b'], null],
  [['a', 'b', 'c'], ['a', 'b'], ['a', 'b']],
  [['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd']]
];
const fig = steps($('figure'), {
  names: ['Next: run it again', 'Next: a new file', 'Show me', 'Next: an insert'],
  notes: {3: 'No. The engine uses its stored list, and the new file is not in it.'},
  draw: i => {
    const [folder, list, read] = moments[i];
    picture.innerHTML = '';
    const row = (name, text) => {
      el('p', {className: 'label', innerHTML: `<b>${name}:</b> ${text}`}, picture);
      return el('div', {className: 'cells'}, picture);
    };
    const old = i ? moments[i - 1] : moments[0];
    const files = row('Folder', `${folder.length} files`);
    folder.forEach(f => el('div', {className: 'cell' + (old[0].includes(f) ? '' : ' changed'), innerHTML: `<b>${f}.parquet</b><small>rows, footer</small>`}, files));
    const known = row('Stored', 'what the engine knows about the files');
    el('div', {className: 'cell' + (i === 4 ? ' changed' : ''), innerHTML: `<b>list</b><small>${list.join(', ')}</small>`}, known);
    list.forEach(f => el('div', {className: 'cell' + (old[1].includes(f) ? '' : ' changed'), innerHTML: `<b>footer</b><small>of ${f}</small>`}, known));
    const rows = row(i ? 'The query reads' : 'The first query read', read ? 'the rows of these files' : '?');
    (read || []).forEach(f => el('div', {className: 'cell on', innerHTML: `<b>${f}.parquet</b><small>rows</small>`}, rows));
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '270px';
fig.show(0);

