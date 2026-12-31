/* a sort with a limit of 100 MB. Each cell is 20 MB */
const moments = [[2, 0, '40 MB of 100 MB'], [5, 0, '100 MB of 100 MB'], [5, 0, '100 MB of 100 MB. The sort asks for 20 MB more: refused'],
  [1, 1, '20 MB of 100 MB'], [0, 3, 'only a small part of each file']];
const fig = steps($('figure'), {
  names: ['Next: more rows', 'Next: the limit', 'Show me', 'Next: merge'],
  guess: {
    at: 2,
    answers: [
      ['It fails', '<b>No.</b> A sort can continue. It moves its rows to the disk, and the memory is free again.'],
      ['It writes its rows to the disk', '<b>✓ Yes.</b> The memory is then free, and the sort asks again.'],
      ['It removes the oldest rows', '<b>No.</b> The result must have all rows. The sort moves them to the disk and reads them again later.']
    ],
    shown: 'It writes its rows to the disk. The memory is then free, and the sort asks again.'
  },
  draw: i => {
    const [used, files, text] = moments[i];
    picture.innerHTML = '';
    el('p', {className: 'label', innerHTML: `<b>Memory:</b> ${text}`}, picture);
    const memory = el('div', {className: 'cells'}, picture);
    for (let n = 0; n < 5; n++) {
      const part = i === 4 && n < 3;
      el('div', {className: 'cell' + (n < used || part ? ' on' : ' free') + (i === 3 && !n ? ' changed' : ''),
        innerHTML: part ? `<b>file ${n + 1}</b><small>next rows</small>` : n < used ? '<b>rows</b><small>20 MB</small>' : 'free<small>20 MB</small>'}, memory);
    }
    el('p', {className: 'label', innerHTML: '<b>Disk:</b> ' + (files ? 'sorted files' : 'nothing')}, picture);
    const disk = el('div', {className: 'cells'}, picture);
    for (let n = 0; n < files; n++) el('div', {className: 'cell changed', innerHTML: `<b>file ${n + 1}</b><small>${n < 2 ? 100 : 60} MB, sorted</small>`}, disk);
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '160px';
fig.show(0);

ask($('check1'), [
  ['When it has more than 100 MB', '100 MB is only the limit in the figure. Without a limit, the answer is always yes.'],
  ['Never', 'Without a limit, the answer is always yes. The sort keeps all rows in memory.', true]
]);
ask($('check2'), [
  ['It writes the table to the disk', 'A hash join cannot do this. The query fails with the error <code>Resources exhausted</code>.'],
  ['The query fails', 'The complete side must fit in memory. The error is <code>Resources exhausted</code>.', true],
  ['It continues with a part of the table', 'The result would then lose matches. The query fails and gives no wrong result.']
]);

/* memory pool simulator */
const size = 100, piece = 20;
const users = [['Sort', true], ['Group by', true], ['Hash join', false]];
let fair = false, held, spilled, failed;
function draw(text) {
  $('bars').innerHTML = '';
  users.forEach(([name, can], i) => {
    const lane = el('div', {className: 'lane'}, $('bars'));
    el('b', {textContent: name}, lane);
    const row = el('div', {className: 'row'}, lane);
    for (let n = 0; n < held[i]; n += piece) el('span', {className: 'box hi', textContent: `${piece} MB`}, row);
    if (!held[i]) el('span', {className: 'mute', textContent: 'nothing in memory'}, row);
    if (spilled[i]) el('span', {className: 'mute', textContent: `${spilled[i]} MB on disk`}, row);
  });
  const used = held.reduce((a, b) => a + b);
  $('poolText').textContent = `${text} Used: ${used} of ${size} MB.`;
  [...$('asks').children].forEach((b, i) => { b.disabled = failed && i < users.length; });
}
const room = i => {
  const used = held.reduce((a, b) => a + b), fixed = held[2];
  return fair && users[i][1] ? (size - fixed) / 2 - held[i] : size - used;
};
function grow(i) {
  const [name, can] = users[i];
  if (room(i) >= piece) { held[i] += piece; return draw(`Granted to ${name}.`); }
  const why = fair && can ? 'this is more than its equal share' : 'the pool is full';
  if (!can) { failed = true; return draw(`Refused: ${why}. ${name} cannot spill, so the query fails. Choose Reset to try again.`); }
  if (!held[i]) { failed = true; return draw(`Refused: ${why}. ${name} has no data to spill, so the query fails. Choose Reset to try again.`); }
  spilled[i] += held[i];
  held[i] = 0;
  // after the spill it asks again, and even that can be too much
  if (room(i) < piece) { failed = true; return draw(`Refused: ${why}. ${name} wrote its data to disk and asked again. Its share is now less than ${piece} MB, so the query fails. Choose Reset to try again.`); }
  held[i] = piece;
  draw(`Refused: ${why}. ${name} wrote its data to disk, freed the memory and asked again.`);
}
function reset() { held = [0, 0, 0]; spilled = [0, 0, 0]; failed = false; draw(fair ? 'Fair pool.' : 'Greedy pool.'); }
users.forEach(([name], i) => { el('button', {textContent: `${name} +${piece} MB`}, $('asks')).onclick = () => grow(i); });
el('button', {textContent: 'Reset'}, $('asks')).onclick = reset;
choices($('pools'), ['Greedy', 'Fair'], i => { fair = i === 1; reset(); });
