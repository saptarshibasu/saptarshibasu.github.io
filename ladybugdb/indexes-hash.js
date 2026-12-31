/* the figure: each key is its own hash, and a slot has two places. An entry is [key, row] */
const before = [[[12, 1], [20, 3]], [[5, 0], [9, 4]], [], [[7, 2]]];
const full = [...before.slice(0, 3), [[7, 2], [3, 5]]];
const after = [[], ...full.slice(1), [[12, 1], [20, 3]]];
// each step: the slots, the slot that the text is about, the slots that changed, a note
const states = [
  [before, -1, [], 'Example: 7 ÷ 4 = 1, remainder 3, so key 7 is in slot 3'],
  [before, 1, [], '9 ÷ 4 = 2, remainder 1'],
  [full, -1, [3], '3 ÷ 4 = 0, remainder 3'],
  [after, -1, [0, 4], '12 ÷ 8 = 1, remainder 4. 20 ÷ 8 = 2, remainder 4'],
  [after, 4, [], '20 ÷ 8 = 2, remainder 4']
];
const fig = steps($('figure'), {
  names: ['Next: a search', 'Next: an insert', 'Show me', 'Next: search again'],
  guess: {
    at: 2,
    answers: [
      ['All keys', '<b>No.</b> Then each growth step of a large index would be slow. Only the keys of one slot can move.'],
      ['The keys of slot 3, which is full', '<b>No.</b> The slots split in a fixed order, and it is the turn of slot 0. A full slot can get an overflow slot.'],
      ['The keys of slot 0, the next in order', '<b>✓ Yes.</b> The slots split in a fixed order. It is not important which slot is full.']
    ],
    shown: 'The keys of slot 0. The slots split in a fixed order. It is not important which slot is full.'
  },
  draw: i => {
    const [list, on, changed, text] = states[i];
    places.innerHTML = '';
    for (let s = 0; s < 5; s++) {
      // slot 4 keeps its space before it exists, so that the buttons do not move
      const slot = list[s] || after[s];
      el('div', {
        className: 'cell' + (s === on ? ' on' : '') + (changed.includes(s) ? ' changed' : '') + (slot.length ? '' : ' free'),
        innerHTML: `<small>slot ${s}</small>` + (slot.map(([key, row]) => `<b>${key}</b><small>row ${row}</small>`).join('') || 'empty')
      }, places).style.visibility = list[s] ? '' : 'hidden';
    }
    note.textContent = text;
  }
});
el('p', {className: 'label', innerHTML: '<b>Slots</b>, each with two places (simplified: the hash of a key is the key)'}, fig.picture);
const places = el('div', {className: 'cells fifths'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['Slot 3', '7 ÷ 4 has the remainder 3. Slot 3 is not split, so the engine reads it.', true],
  ['Slot 7', 'The engine divides by 8 only if the slot from the division by 4 is split. Slot 3 is not split.'],
  ['All five slots', 'The hash always selects one slot. The engine does not read the others.']
]);
ask($('check2'), [
  ['The engine refuses it', 'A slot can have a link to an overflow slot. The key goes there.'],
  ['It goes into an overflow slot', 'The full slot gets a link to the overflow slot. A later split of the full slot can divide its keys again.', true],
  ['It goes into the next free slot', 'Then a search would not find it. The hash must lead to the key, so the full slot has a link to an overflow slot.']
]);

/* linear hashing: the model to try */
const keys = [5, 12, 7, 20, 9, 3, 16, 31, 14, 2, 27, 8];
let level, split, table, count;
function drawHash(text) {
  $('slots').innerHTML = '';
  table.forEach((slot, i) => {
    const lane = el('div', {className: 'lane'}, $('slots'));
    el('b', {textContent: 'slot ' + i}, lane);
    slot.forEach((k, j) => el('span', {className: 'cell' + (j >= 2 ? ' hi' : ''), innerHTML: k + (j >= 2 ? '<small>overflow</small>' : '')}, lane));
    if (i === split) el('span', {className: 'mute', textContent: '← next slot to split'}, lane);
  });
  $('hashText').textContent = text;
  $('hashAdd').disabled = count >= keys.length;
}
const slotOf = k => { let s = k % (2 ** level); return s < split ? k % (2 ** (level + 1)) : s; };
function resetHash() { level = 1; split = 0; table = [[], []]; count = 0; drawHash('Two empty slots.'); }
$('hashAdd').onclick = () => {
  const k = keys[count++];
  const target = slotOf(k);
  table[target].push(k);
  let text = `Key ${k} goes to slot ${target}.`;
  if (count > table.length * 2 * 0.7) {
    const old = table[split];
    const moved = split;
    table[moved] = [];
    table.push([]);
    old.forEach(x => table[x % (2 ** (level + 1))].push(x));
    split++;
    if (split === 2 ** level) { level++; split = 0; }
    text += `The table was more than 70% full, so the index split slot ${moved} into slots ${moved} and ${table.length - 1}.`;
  }
  drawHash(text);
};
$('hashReset').onclick = resetHash;
resetHash();
