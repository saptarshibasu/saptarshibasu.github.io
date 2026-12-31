/* from the files to the data of one person */
const ages = [30, 25, 41, 65];
const forward = people.map((_, n) => follows.filter(e => e[0] === n).map(e => e[1]));
const backward = people.map((_, n) => follows.filter(e => e[1] === n).map(e => e[0]));
let step = 0, who = 0;
const label = (box, html) => el('p', {className: 'label', innerHTML: html}, box);
const cell = (box, text, small, cls = '') => el('div', {className: 'cell ' + cls, innerHTML: text + (small === undefined ? '' : `<small>${small}</small>`)}, box);
const row = box => el('div', {className: 'cells'}, box);

const fig = steps($('figure'), {
  names: ['Next: open the data file', 'Next: open a table', 'Next: the relationships', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['It reads the lists of all persons', '<b>No.</b> With millions of persons, this is slow. The engine has a second copy of the relationships, sorted by the person at the end of the arrow.'],
      ['It has a second set of lists', '<b>✓ Yes.</b> The second set is sorted by the person at the end of the arrow.'],
      ['It searches the primary key index', '<b>No.</b> This index finds a person by key. It does not contain relationships.']
    ],
    shown: 'The engine has a second set of lists. It is sorted by the person at the end of the arrow.'
  },
  draw: i => { step = i; if (i > 2) who = 0; draw(); }
});
fig.picture.style.minHeight = '250px';
const pick = el('div', {className: 'jump'}, fig.picture);
pick.setAttribute('role', 'group');
pick.setAttribute('aria-label', 'Choose a person');
const pickers = people.map(([name], p) => {
  const b = el('button', {textContent: name}, pick);
  b.onclick = () => { who = p; draw(); };
  return b;
});
const view = el('div', {}, fig.picture);

const lists = (title, all) => {
  label(view, title);
  const box = row(view);
  all.forEach((list, p) => cell(box, list.map(i => people[i][0]).join(', '), 'list of ' + people[p][0], p === who ? 'on' : ''));
};
const views = [
  () => {
    label(view, '<b>The two main files</b>');
    const main = row(view);
    cell(main, 'social.lbdb', 'data file: tables, indexes, catalog');
    cell(main, 'social.lbdb.wal', 'log: the newest changes');
    label(view, '<b>Only at certain times</b>');
    const more = row(view);
    cell(more, 'while a checkpoint runs', 'old log, new pages', 'free');
    cell(more, 'during a large load', 'temporary space', 'free');
    cell(more, 'with partitions or named graphs', 'more data files', 'free');
  },
  () => {
    label(view, '<b>social.lbdb</b>, from the first page on. The order after page 0 is an example.');
    const file = row(view);
    [['page 0', 'header', 'on'], ['Person', 'node table'], ['Follows', 'forward'], ['Follows', 'backward'], ['Index', 'primary key'],
      ['Catalog', 'names of tables'], ['Metadata', 'pages of each column'], ['free', 'pages', 'free']].forEach(part => cell(file, ...part));
  },
  () => {
    [['name', people.map(p => p[0])], ['age', ages]].forEach(([name, values]) => {
      label(view, `Column <b>${name}</b>`);
      const box = row(view);
      values.forEach((v, p) => cell(box, v, 'row ' + p, p === who ? 'on' : ''));
    });
  },
  () => lists('<b>Forward:</b> who does this person follow?', forward),
  () => { views[3](); lists('<b>Backward:</b> who follows this person?', backward); }
];
function draw() {
  pick.hidden = step < 2 || step === 3;
  pickers.forEach((b, p) => b.setAttribute('aria-pressed', p === who));
  view.innerHTML = '';
  views[step]();
}
fig.show(0);

/* all numbers: node group, forward CSR, backward CSR */
function buildCsr(lists) { // bulk-load layout, with free slots after each region of 2 nodes
  const ends = [], nbrs = [];
  [0, 2].forEach(first => {
    const rows = lists[first].length + lists[first + 1].length;
    nbrs.push(...lists[first]);
    ends.push(nbrs.length);
    nbrs.push(...lists[first + 1]);
    for (let i = Math.ceil(rows / 0.8) - rows; i > 0; i--) nbrs.push(null);
    ends.push(nbrs.length);
  });
  return {ends, lengths: lists.map(l => l.length), nbrs};
}
const directions = [['whoFwd', 'Forward: who they follow', buildCsr(forward)], ['whoBwd', 'Backward: who follows them', buildCsr(backward)]];
const buttons = people.map(([name], i) => {
  const b = el('button', {textContent: `${i}: ${name}`}, $('whoPick'));
  b.onclick = () => numbers(i);
  return b;
});
function numbers(n) {
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  $('whoNode').innerHTML = '';
  people.forEach((p, i) => cell($('whoNode'), p[0], `[${i}]`, i === n ? 'on' : ''));
  directions.forEach(([id, title, {ends, lengths, nbrs}]) => {
    const box = $(id), start = n ? ends[n - 1] : 0, stop = start + lengths[n];
    box.innerHTML = '';
    label(box, `<b>${title}</b>`);
    [['end', ends, i => i === n - 1], ['length', lengths, i => i === n], ['neighbor', nbrs, i => i >= start && i < stop]].forEach(([name, values, hit]) => {
      label(box, name);
      const line = row(box);
      values.forEach((v, i) => cell(line, v === null ? '–' : v, `[${i}]`,
        (hit(i) ? 'on' : v === null ? 'free' : '') + (name === 'neighbor' && v === n ? ' changed' : '')));
    });
    const at = nbrs.flatMap((v, i) => v === n ? [i] : []);
    el('p', {textContent: `The list of ${people[n][0]}: ${nbrs.slice(start, stop).map(i => people[i][0]).join(', ') || 'none'}. Number ${n} is also in other lists, at position ${at.join(', ') || 'none'}.`}, box);
  });
}
numbers(0);

ask($('check1'), [
  ['In page 0', 'Page 0 is the only page with a fixed place. It says where the catalog and the metadata are.', true],
  ['In the metadata', 'The metadata says where each column is. The engine must read page 0 to find the metadata too.'],
  ['In the log', 'The log holds changes. It is a different file.']
]);
ask($('check2'), [
  ['social.lbdb', 'The data file gets the changes at a checkpoint, not before.'],
  ['social.lbdb.wal', 'The log keeps each committed change until a checkpoint copies it into the data file.', true]
]);
