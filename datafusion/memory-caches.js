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
  guess: {
    at: 2,
    answers: [
      ['Yes, each query lists the folder', '<b>No.</b> The engine lists the folder only if it has no stored list.'],
      ['Yes, the engine notices the change', '<b>No.</b> Nothing tells the engine that the folder changed. It uses its stored list.'],
      ['No, the engine uses its stored list', '<b>✓ Yes.</b> The new file is not in the list, so the query does not read it.']
    ],
    shown: 'No. The engine uses its stored list, and the new file is not in it.'
  },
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

ask($('check1'), [
  ['Yes', 'The engine keeps facts about the files, but no rows. Each query reads the rows that it needs again.', true],
  ['No, it has the rows in memory', 'The engine does not cache table data. It keeps only facts about the files.']
]);
ask($('check2'), [
  ['The engine finds them itself', 'By default a stored list has no maximum age, and the engine does not notice a change in the folder.'],
  ['You set a maximum age for the list', 'After this time, the engine lists the folder again. The setting is <code>list_files_cache_ttl</code>.', true]
]);
