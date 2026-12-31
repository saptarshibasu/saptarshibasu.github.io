/* one file of 8 MB for three partitions. A bar shows bytes: 0 to 8 MB is the full width */
const groups = [0, 1, 2, 3, 4, 5, 6, 7];
const readers = [[0, 1, 2], [3, 4, 5], [6, 7]];
const edge = n => (n * 8 / 3).toFixed(1);
const fig = steps($('figure'), {
  names: ['Next: divide it', 'Next: group 5', 'Show me', 'Next: all partitions'],
  guess: {
    at: 2,
    answers: [
      ['Partitions 2 and 3, each a part of it', '<b>No.</b> A row group has only one reader. The first byte of row group 5 is in the range of partition 2.'],
      ['Partition 3, it has the larger part', '<b>No.</b> By default, the size of the parts does not matter. The first byte of row group 5 is in the range of partition 2.'],
      ['Partition 2, the row group starts there', '<b>✓ Yes.</b> The first byte decides. Partition 2 continues after the end of its range.']
    ],
    shown: 'Partition 2 reads it, because the row group starts there. It continues after the end of its range.'
  },
  draw: i => {
    picture.innerHTML = '';
    // one line: its name, its bars from and to a number of MB, and a text
    const line = (name, bars, text, on) => {
      el('b', {textContent: name}, picture);
      const track = el('div', {className: 'track' + (on ? ' on' : '')}, picture);
      bars.forEach(([from, to]) => {
        const bar = el('i', {}, track);
        bar.style.setProperty('--at', from / .8);
        bar.style.setProperty('--to', to / .8);
      });
      el('span', {className: 'verdict', textContent: text}, picture);
    };
    line('File', groups.map(g => [g, g + 1]), '8 row groups of 1 MB');
    if (i === 2 || i === 3) line('Group 5', [[5, 6]], '5.0 to 6.0 MB', true);
    if (i) readers.forEach((mine, p) => line(`Part ${p + 1}`, i === 4 || i === 3 && p === 1 ? mine.map(g => [g, g + 1]) : [[p * 8 / 3, (p + 1) * 8 / 3]],
      i < 3 || i === 3 && p !== 1 ? `${edge(p)} to ${edge(p + 1)} MB` : `reads row groups ${mine.join(', ')}`, i === 3 && p === 1));
  }
});
const picture = el('div', {className: 'bars'}, fig.picture);
fig.picture.style.minHeight = matchMedia('(max-width:699px)').matches ? '290px' : '190px';
fig.show(0);

ask($('check1'), [
  ['One', 'The row group starts in the first range, so partition 1 reads all of it. The other partitions find no row group that starts in their range.', true],
  ['Four', 'A row group has only one reader. It belongs to the range that holds its first byte.']
]);
ask($('check2'), [
  ['One', 'The engine cannot divide a compressed file, so one partition reads all of it.', true],
  ['Four', 'The engine cannot divide a compressed file. The size of the file does not change this.']
]);

/* answers to supports_filters_pushdown */
const answers = [
  ['Exact', 'DataSourceExec: filter=[amount > 20]', 'I return only rows that pass. The engine adds no filter of its own. Folder names of a partitioned table give this answer.'],
  ['Inexact', 'FilterExec: amount > 20\n  DataSourceExec: filter=[amount > 20]', 'I use it to skip data, but I can also return wrong rows. The engine tests every row again. Parquet columns give this answer by default.'],
  ['Unsupported', 'FilterExec: amount > 20\n  DataSourceExec', 'I cannot use it. The engine applies the whole filter. This is the default for a new provider.']
];
choices($('answers'), answers.map(a => a[0]), i => {
  $('ansPlan').textContent = answers[i][1];
  $('ansText').textContent = answers[i][2];
});

/* 8 row groups cut by byte range */
$('split').oninput = () => {
  const n = +$('split').value, size = 8 / n;
  $('ranges').innerHTML = '';
  let idle = 0;
  for (let p = 0; p < n; p++) {
    const lane = el('div', {className: 'lane'}, $('ranges'));
    el('b', {textContent: `Part ${p + 1}`}, lane);
    const row = el('div', {className: 'row'}, lane);
    const from = p * size, to = from + size;
    for (let g = 0; g < 8; g++) if (g >= from - 1e-9 && g < to - 1e-9) el('span', {className: 'box', textContent: `group ${g}`}, row);
    el('span', {className: 'mute', textContent: `${from.toFixed(1)} to ${to.toFixed(1)} MB`}, row);
    if (!row.querySelector('.box')) idle++;
  }
  $('splitText').textContent = 8 % n ? 'Some ranges end inside a row group. The group belongs to the range where it starts, so some partitions have more work.' : 'Every range ends between two row groups, so all partitions have the same work.';
  if (n === 1) $('splitText').textContent = 'One partition reads the whole file.';
};
$('split').oninput();
