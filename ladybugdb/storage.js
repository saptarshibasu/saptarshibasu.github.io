/* where one person lives: node group, forward CSR, backward CSR */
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
const directions = [
  ['whoFwd', buildCsr(people.map((_, n) => follows.filter(e => e[0] === n).map(e => e[1])))],
  ['whoBwd', buildCsr(people.map((_, n) => follows.filter(e => e[1] === n).map(e => e[0])))]
];
choices($('whoPick'), people.map((p, i) => `${i}: ${p[0]}`), n => {
  const cell = (box, v, i, hi, ref) => el('div', {className: 'cell' + (hi ? ' hi' : v === null ? ' dim' : '') + (ref ? ' chg' : ''), innerHTML: `${v === null ? '–' : v}<small>[${i}]</small>`}, box);
  $('whoNode').innerHTML = '';
  people.forEach((p, i) => cell($('whoNode'), p[0], i, i === n));
  directions.forEach(([id, {ends, lengths, nbrs}]) => {
    const box = $(id), start = n ? ends[n - 1] : 0, stop = start + lengths[n];
    box.innerHTML = '';
    [['end', ends, i => i === n - 1], ['length', lengths, i => i === n], ['neighbor', nbrs, i => i >= start && i < stop]].forEach(([label, values, hi]) => {
      el('p', {className: 'mute', textContent: label}, box);
      const row = el('div', {className: 'cells'}, box);
      values.forEach((v, i) => cell(row, v, i, hi(i), label === 'neighbor' && v === n));
    });
    el('p', {textContent: `${people[n][0]}'s list: ${nbrs.slice(start, stop).map(i => people[i][0]).join(', ') || 'none'}`}, box);
    const at = nbrs.flatMap((v, i) => v === n ? [i] : []);
    el('p', {className: 'mute', textContent: `Number ${n} also appears in other lists at position ${at.join(', ') || 'none'}.`}, box);
  });
});
