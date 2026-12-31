/* versions of a catalog entry, newest first, and what transactions A, B and C see */
const oldV = 'id, name', newV = 'id, name, age';
const alter = [
  [[['committed at 5', oldV]], [oldV, oldV, oldV]],
  [[['written by A', newV], ['committed at 5', oldV]], [newV, oldV, oldV]],
  [[['committed at 9', newV], ['committed at 5', oldV]], ['finished', '?', '?']],
  [[['committed at 9', newV], ['committed at 5', oldV]], ['finished', oldV, newV]],
  [[['committed at 5', oldV]], ['finished', oldV, oldV]]
];
const who = ['A, which runs the ALTER', 'B, which started before the ALTER', 'C, which starts now'];
const fig = steps($('figure'), {
  names: ['Next: add a column', 'Next: commit', 'Show me', 'Next: a rollback'],
  guess: {
    at: 2,
    answers: [
      ['id, name, age', '<b>No.</b> B started before the commit, so the new version stays hidden from it.'],
      ['id, name', '<b>✓ Yes.</b> The new version has the commit time 9, and B started before that.'],
      ['None: B gets an error', '<b>No.</b> The old version is still there, so B can continue.']
    ],
    shown: 'B sees <code>id, name</code>. The new version has the commit time 9, and B started before that.'
  },
  draw: i => {
    versions.innerHTML = '';
    const [list, sees] = alter[i];
    list.forEach(([when, cols], v) => el('div', {
      className: 'cell' + ((i === 1 || i === 2) && v === 0 ? ' changed' : ''), innerHTML: `<b>${cols}</b><small>${when}</small>`
    }, versions));
    view.innerHTML = '<tr><th>Transaction</th><th>What it sees</th></tr>'
      + who.map((name, t) => `<tr><td>${name}</td><td>${sees[t]}</td></tr>`).join('');
  }
});
el('p', {className: 'label', innerHTML: '<b>Versions of the entry Person</b>, the newest first'}, fig.picture);
const versions = el('div', {className: 'cells'}, fig.picture);
const view = el('table', {}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['An error', 'Only one open transaction can change an entry.', true],
  ['A second new version', 'Two new versions of one entry cannot exist at the same time.'],
  ['It waits', 'The engine does not wait here. The second transaction gets an error.']
]);
ask($('check2'), [
  ['It uses the old plan', 'The version number of the catalog changed, so the engine does not use the old plan.'],
  ['The engine plans it again', 'Each change increases the version number of the catalog. The engine sees this and makes a new plan.', true],
  ['It fails', 'The engine makes a new plan. The program does not have to prepare the query again.']
]);

/* a string in memory */
function drawString() {
  const bytes = new TextEncoder().encode($('str').value), short = bytes.length <= 12;
  const text = (from, to) => new TextDecoder().decode(bytes.slice(from, to)) || '(empty)';
  const parts = [['4 bytes: length', bytes.length], ['4 bytes: first characters', text(0, 4)],
    ['8 bytes: ' + (short ? 'other characters' : 'address'), short ? text(4, 12) : 'position of the text']];
  $('strOut').textContent = '';
  parts.forEach(([label, value]) => {
    const box = el('span', { className: 'box' }, $('strOut'));
    el('span', { className: 'mute', textContent: label + ': ' }, box);
    el('b', { textContent: value }, box);
  });
  $('strText').textContent = short ? 'A text of up to 12 bytes fits in the string, so a reader needs no other memory.'
    : 'The text is longer than 12 bytes, so the whole text is in another place. The string also has its first 4 bytes. Most comparisons of different strings need only these bytes.';
}
$('str').oninput = drawString;
drawString();
