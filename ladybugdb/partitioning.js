/* writing: rows go to the partition of their day */
let dayParts = [];
function drawParts(text) {
  $('parts').textContent = '';
  dayParts.forEach((p, i) => {
    const lane = el('div', { className: 'lane' }, $('parts'));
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

/* reading: which partitions a filter leaves */
const days = ['p0: 22 Nov', 'p1: 19 Nov', 'p2: 23 Nov'];
const filters = [
  ["time >= TIMESTAMP('2026-11-22 09:00:00')", [0, 2], '19 November ends before this time. In the partition of 22 November, the filter must still check every row.'],
  ["time = TIMESTAMP('2026-11-19 10:00:00')", [1], 'One time belongs to one day.'],
  ["time < TIMESTAMP('2026-11-01 00:00:00')", [], 'No partition can match, so the engine reads nothing.'],
  ['date_part(\'hour\', time) = 10', [0, 1, 2], 'The partition key is inside a function, so the planner does not know which days match. The engine reads all partitions.'],
  ['id = 7', [0, 1, 2], 'The filter does not use the partition key, so the engine must read every partition.']
];
choices($('filter'), filters.map(f => f[0]), i => {
  $('read').textContent = '';
  days.forEach((d, j) => el('span', { className: 'box' + (filters[i][1].includes(j) ? ' hi' : ' dim'), textContent: d }, $('read')));
  $('readText').textContent = filters[i][2];
});
