/* linear hashing */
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
