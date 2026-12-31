/* versions of a catalog entry */
const oldV = 'id, name', newV = 'id, name, age';
const alter = [
  ['1. Before', [['committed at 5', oldV]], [oldV, oldV, oldV], 'One version, seen by everybody.'],
  ['2. ALTER runs', [['written by A', newV], ['committed at 5', oldV]], [newV, oldV, oldV], 'The new version carries the ID of transaction A, so only A sees it.'],
  ['3. A commits', [['committed at 9', newV], ['committed at 5', oldV]], ['finished', oldV, newV], 'The ID is replaced by the commit time, 9. B started before 9, so it keeps the old version. C started after 9.'],
  ['If A rolls back', [['committed at 5', oldV]], ['finished', oldV, oldV], 'The new version is taken away again.']
];
choices($('alter'), alter.map(a => a[0]), i => {
  $('versions').textContent = '';
  alter[i][1].forEach(([when, cols], j) => {
    if (j) el('span', { className: 'mute', textContent: '\u2192' }, $('versions'));
    el('span', { className: 'box' + (j === 0 ? ' hi' : ''), textContent: `${cols} (${when})` }, $('versions'));
  });
  ['seeA', 'seeB', 'seeC'].forEach((id, j) => { $(id).textContent = alter[i][2][j]; });
  $('alterText').textContent = alter[i][3];
});

/* a string in memory */
function drawString() {
  const bytes = new TextEncoder().encode($('str').value), short = bytes.length <= 12;
  const text = (from, to) => new TextDecoder().decode(bytes.slice(from, to)) || '(empty)';
  const parts = [['4 bytes: length', bytes.length], ['4 bytes: first characters', text(0, 4)],
    ['8 bytes: ' + (short ? 'the rest' : 'address'), short ? text(4, 12) : 'where the text is']];
  $('strOut').textContent = '';
  parts.forEach(([label, value]) => {
    const box = el('span', { className: 'box' }, $('strOut'));
    el('span', { className: 'mute', textContent: label + ': ' }, box);
    el('b', { textContent: value }, box);
  });
  $('strText').textContent = short ? 'Up to 12 bytes fit inside, so no other memory has to be read.'
    : 'Longer than 12 bytes: the whole text is kept elsewhere. The first 4 bytes are repeated here, so most comparisons of different strings are settled without going there.';
}
$('str').oninput = drawString;
drawString();
