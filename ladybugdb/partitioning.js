/* three partitions with their rows, and in each step: the filter, and which of them the engine reads */
const days = [['22 November', '08:00, 22:00'], ['19 November', '10:00'], ['23 November', '00:00']];
const filters = [
  ['id = 7', [0, 1, 2]],
  ["time = TIMESTAMP('2026-11-19 10:00:00')", [1]],
  ["time >= TIMESTAMP('2026-11-22 09:00:00')"],
  ["time >= TIMESTAMP('2026-11-22 09:00:00')", [0, 2]],
  ["time < TIMESTAMP('2026-11-01 00:00:00')", []],
  ["date_part('hour', time) = 10", [0, 1, 2]]
];
const fig = steps($('figure'), {
  names: ['Next: one time', 'Next: a start time', 'Show me', 'Next: an early time', 'Next: a function'],
  guess: {
    at: 2,
    answers: [
      ['Only 23 November', '<b>No.</b> The row of 22 November at 22:00 also matches. The engine must read that partition.'],
      ['22 and 23 November', '<b>✓ Yes.</b> Both days have times after the start time.'],
      ['All three', '<b>No.</b> 19 November ends before the start time, so no row of that day can match.']
    ],
    shown: '22 and 23 November. Both days have times after the start time.'
  },
  draw: i => {
    const [text, read] = filters[i];
    filter.textContent = 'WHERE ' + text;
    parts.innerHTML = '';
    days.forEach(([day, times], p) => {
      const hit = read && read.includes(p);
      el('div', {
        className: 'cell' + (hit ? ' on' : ''),
        innerHTML: `<b>${day}</b><small>${times}</small>${!read ? '?' : hit ? 'read' : 'skipped'}`
      }, parts);
    });
  }
});
el('p', {className: 'label', innerHTML: '<b>Filter of the query</b>'}, fig.picture);
const filter = el('pre', {}, el('div', {className: 'side'}, fig.picture)).appendChild(el('code'));
el('p', {className: 'label', innerHTML: '<b>Partitions of the table Events</b>, with the times of their rows'}, fig.picture);
const parts = el('div', {className: 'cells'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['The insert fails', 'The engine makes partitions for new days itself.'],
  ['The row goes to the nearest day', 'A partition holds only the rows of its own day.'],
  ['The transaction creates a partition', 'If the transaction rolls back, the new partition no longer exists.', true]
]);
ask($('check2'), [
  ['Yes', 'This version can drop only the whole table.'],
  ['No', 'You can drop only the whole table. To remove the rows, delete them.', true]
]);

/* writing: rows go to the partition of their day */
let dayParts = [];
function drawParts(text) {
  $('dayParts').textContent = '';
  dayParts.forEach((p, i) => {
    const lane = el('div', { className: 'lane' }, $('dayParts'));
    el('b', { textContent: `Events_p${i}: ${p.day}` }, lane);
    const row = el('div', { className: 'row' }, lane);
    p.rows.forEach(r => el('span', { className: 'box' + (r === p.fresh ? ' hi' : ''), textContent: r }, row));
    p.fresh = null;
  });
  $('addText').textContent = text;
}
[['22 Nov', '08:00'], ['22 Nov', '22:00'], ['19 Nov', '10:00'], ['23 Nov', '00:00']].forEach(([day, time]) => {
  el('button', { textContent: `Insert ${day}, ${time}` }, $('add')).onclick = e => {
    let part = dayParts.find(p => p.day === day);
    const isNew = !part;
    if (isNew) dayParts.push(part = { day, rows: [] });
    part.rows.push(part.fresh = time);
    e.currentTarget.disabled = true;
    drawParts(isNew ? `There is no partition for ${day}, so the transaction creates Events_p${dayParts.length - 1}.`
      : `${day} already has a partition. The row goes there.`);
  };
});
el('button', { textContent: 'Reset' }, $('add')).onclick = () => {
  dayParts = [];
  [...$('add').children].forEach(b => { b.disabled = false; });
  drawParts('The table is empty and has no partitions.');
};
drawParts('The table is empty and has no partitions.');
