/* versions of a catalog entry */
const oldV = 'id, name', newV = 'id, name, age';
const alter = [
  ['1. Before', [['committed at 5', oldV]], [oldV, oldV, oldV], 'There is one version, and every transaction sees it.'],
  ['2. ALTER runs', [['written by A', newV], ['committed at 5', oldV]], [newV, oldV, oldV], 'The new version has the ID of transaction A, so only A sees it.'],
  ['3. A commits', [['committed at 9', newV], ['committed at 5', oldV]], ['finished', oldV, newV], 'The commit time, 9, replaces the ID. B started before 9, so it still sees the old version. C started after 9, so it sees the new version.'],
  ['If A rolls back', [['committed at 5', oldV]], ['finished', oldV, oldV], 'The engine removes the new version.']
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
