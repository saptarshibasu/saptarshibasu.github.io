/* the figure: one line for each letter. A cell: [letter, number of keys below it]. Keys in order, with their rows */
const letters = [[['c', 3], ['d', 1]], [['a', 2], ['o', 1], ['o', 1]], [['r', 1], ['t', 1], ['w', 1], ['g', 1]]];
const ends = [['car', 3], ['cat', 0], ['cow', 2], ['dog', 1]];
// each step: the cells that the engine reads on each line, the keys that it finds, a note
const reads = [
  [[], [], [], [], 'Example: c, a, t is the key cat'],
  [[0], [1], [2], [2], 'Three letters, three steps'],
  [[], [], [], [], 'Keys after cat, in the order of the alphabet'],
  [[0, 1], [0, 1, 2], [1, 2, 3], [2, 3], 'The result is rows 2 and 1']
];
const fig = steps($('figure'), {
  names: ['Next: a search', 'Next: a range', 'Show me'],
  guess: {
    at: 2,
    answers: [
      ['Read all keys and compare each one', '<b>No.</b> The tree is in key order. The engine skips each part that is fully outside the range.'],
      ['Find cat and continue to the right', '<b>✓ Yes.</b> The branches are in key order. All later keys are to the right.'],
      ['Search again for each possible key', '<b>No.</b> There are too many possible keys. The tree shows directly which keys exist.']
    ],
    shown: 'It finds cat and continues to the right. The branches are in key order.'
  },
  draw: i => {
    tree.innerHTML = '';
    letters.forEach((line, depth) => line.forEach(([letter, width], c) => {
      const cell = el('div', {className: 'cell' + (reads[i][depth].includes(c) ? ' on' : ''), innerHTML: `<b>${letter}</b>`}, tree);
      cell.style.gridColumn = 'span ' + width;
    }));
    ends.forEach(([key, row], c) => el('div', {
      className: 'cell' + (reads[i][3].includes(c) ? ' on' : ''), innerHTML: `${key}<small>row ${row}</small>`
    }, tree));
    note.textContent = reads[i][4];
  }
});
el('p', {className: 'label', innerHTML: '<b>Tree</b> (simplified: one letter in each node), and the row of each key'}, fig.picture);
const tree = el('div', {className: 'cells fourths'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['A new path with three nodes', 'The path c, a exists already. The new key shares it.'],
  ['One new branch below c, a', 'The new key shares c and a. Only b is new, and it is to the left of r.', true],
  ['Nothing, until the tree is built again', 'The engine adds a key to the tree that exists. It does not build the tree again.']
]);
ask($('check2'), [
  ['price = 5', 'The optimizer uses the index if its estimated cost is lower than a scan.', true],
  ['price > 5', 'The tree has the order, but the optimizer uses an ART index for ranges only if it is the primary key index.'],
  ['Both', 'For a property that is not the primary key, the optimizer uses the index only for equality.']
]);

/* radix tree: the model to try */
let words;
function drawArt() {
  const root = {kids: new Map()};
  words.forEach(w => {
    let n = root;
    for (const c of w) {
      if (!n.kids.has(c)) n.kids.set(c, {kids: new Map()});
      n = n.kids.get(c);
    }
    n.end = true;
  });
  const lines = [];
  const kind = n => n <= 4 ? 'Node4' : n <= 16 ? 'Node16' : n <= 48 ? 'Node48' : 'Node256';
  const walk = (n, depth, label) => {
    lines.push('  '.repeat(depth) + label + (n.end ? ' $' : '') + (n.kids.size ? `   [${kind(n.kids.size)}: ${n.kids.size}]` : ''));
    [...n.kids.keys()].sort().forEach(c => walk(n.kids.get(c), depth + 1, c));
  };
  walk(root, 0, 'root');
  $('art').textContent = lines.join('\n');
}
function resetArt() { words = ['car', 'cat', 'cow', 'dog']; drawArt(); }
$('artAdd').onclick = () => {
  const w = $('artKey').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (w && !words.includes(w)) words.push(w);
  $('artKey').value = '';
  drawArt();
};
$('artKey').onkeydown = e => { if (e.key === 'Enter') $('artAdd').click(); };
$('artReset').onclick = resetArt;
resetArt();
