/* where the extension is after each step: the statement, the file on the disk, the open database */
const phases = [
  ['no statement yet', 'not there', 'not loaded'],
  ['INSTALL fts', 'in the folder', 'not loaded'],
  ['LOAD fts', 'in the folder', 'loaded'],
  ['close, then open again', '?', '?'],
  ['LOAD fts', 'in the folder', 'loaded']
];
const fig = steps($('figure'), {
  names: ['Next: install it', 'Next: load it', 'Next: open again', 'Show me'],
  notes: {4: 'Only LOAD. The file is still on the disk, but a database starts without the extension each time that you open it.'},
  draw: i => {
    const [text, file, code] = phases[i];
    statement.textContent = text;
    disk.innerHTML = loaded.innerHTML = '';
    const cell = (box, name, state, changed) => el('div', {
      className: 'cell' + (/^(not|\?)/.test(state) ? ' free' : '') + (changed ? ' changed' : ''),
      innerHTML: `<b>${name}</b><small>${state}</small>`
    }, box);
    cell(disk, 'file of fts', file, i === 1);
    cell(loaded, 'core', 'always there');
    cell(loaded, 'functions of fts', code, code === 'loaded');
  }
});
const part = name => {
  el('p', {className: 'label', innerHTML: name}, fig.picture);
  return el('div', {}, fig.picture);
};
const said = part('<b>What you do</b>'), disk = part('<b>On your disk</b>: the folder for extensions'), loaded = part('<b>In your process</b>: the open database');
said.className = 'side';
disk.className = loaded.className = 'cells';
const statement = el('pre', {}, said);
el('p', {className: 'label', textContent: 'Simplified: some programs already contain extensions. The database loads these itself.'}, fig.picture);
fig.picture.style.minHeight = '300px';
fig.show(0);


/* install and load */
const ext = [
  ['INSTALL 1: Search the folder', 'If the file is already in the folder, INSTALL does nothing. FORCE INSTALL replaces it.'],
  ['INSTALL 2: Get the library', 'The database downloads the library, or copies it from a local folder, to a temporary file. It then renames the file. In this way, no program can load an incomplete file.'],
  ['INSTALL 3: Get other libraries', 'If the extension has an installer, the database gets and runs it. The installer gets shared libraries such as those of DuckDB.'],
  ['LOAD 1: Open the library', 'For a name such as fts, the database searches the folder. For a path, it opens that file.'],
  ['LOAD 2: Ask for its name', 'If an extension with that name is already loaded, the database closes the library again.'],
  ['LOAD 3: Start it', 'The start function of the extension runs. It registers functions, types and file systems. All connections to the database can use them.']
];
choices($('ext'), ext.map(e => e[0]), i => { $('extText').textContent = ext[i][1]; });
