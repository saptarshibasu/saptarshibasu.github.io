/* three threads share eight morsels. For each step: the morsels of each thread, and how many of them are done */
const work = [
  [[[], 0], [[], 0], [[], 0]],
  [[[1], 0], [[2], 0], [[3], 0]],
  [[[1], 1], [[2], 0], [[3], 0]],
  [[[1, 4], 1], [[2], 0], [[3], 0]],
  [[[1, 4, 5, 7], 3], [[2, 6], 1], [[3, 8], 1]]
];
const fig = steps($('figure'), {
  names: ['Next: the threads start', 'Next: one finishes', 'Show me', 'Next: later'],
  guess: {
    at: 2,
    answers: [
      ['It waits for the other two threads', '<b>No.</b> Morsels are left, and thread 1 can read one now.'],
      ['It takes the next morsel from the table', '<b>✓ Yes.</b> The threads share the position of the next morsel. The thread that finishes first takes it.'],
      ['It takes a part of the work of thread 3', '<b>No.</b> A morsel belongs to one thread until it is complete. The table still has other morsels.']
    ],
    shown: 'It takes the next morsel from the table, because the threads share the position of the next morsel.'
  },
  draw: i => {
    const taken = k => k < 0 ? [] : work[k].flatMap(([list]) => list);
    left.innerHTML = '';
    for (let m = 1; m <= 8; m++) {
      const gone = taken(i).includes(m), now = gone && !taken(i - 1).includes(m);
      el('div', {className: 'cell' + (gone ? ' free' : '') + (now ? ' changed' : ''), innerHTML: `<b>${m}</b><small>${gone ? 'taken' : 'waits'}</small>`}, left);
    }
    work[i].forEach(([list, ready], t) => {
      rows[t].innerHTML = '';
      list.forEach((m, k) => {
        const before = i && work[i - 1][t], same = before && before[0].includes(m) && (k < before[1]) === (k < ready);
        el('div', {className: 'cell' + (k < ready ? '' : ' on') + (same ? '' : ' changed'), innerHTML: `<b>${m}</b><small>${k < ready ? 'done' : 'reads'}</small>`}, rows[t]);
      });
      if (!list.length) el('div', {className: 'cell free', innerHTML: '<b>&nbsp;</b><small>no work</small>'}, rows[t]);
    });
  }
});
el('p', {className: 'label', innerHTML: '<b>Table</b>, with eight morsels'}, fig.picture);
const left = el('div', {className: 'cells fourths'}, fig.picture);
const rows = [1, 2, 3].map(t => {
  const lane = el('div', {className: 'lane', innerHTML: `<b>Thread ${t}</b>`}, fig.picture);
  return el('div', {className: 'row'}, lane);
});
fig.show(0);

ask($('check1'), [
  ['They wait from the start', 'They wait only if no morsel is left.'],
  ['They take the other morsels', 'A slow thread keeps only its own morsel. All other morsels are free for the other threads.', true],
  ['They also read the morsel of thread 3', 'Each morsel belongs to one thread. If two threads read it, its rows would be in the result two times.']
]);
ask($('check2'), [
  ['The slowest thread would decide when the query ends', 'The other threads would finish early and have no work. Small morsels keep all threads busy.', true],
  ['Two threads would read the same rows', 'Three equal parts have no row in common. The problem is the time that each part needs.'],
  ['A table can only have eight parts', 'Eight is only the number in this figure. A large table has many morsels.']
]);

/* pipelines */
let timer;
$('play').onclick = () => {
  clearInterval(timer);
  const boxes = [...document.querySelectorAll('[data-p]')];
  let t = 0;
  const tick = () => {
    boxes.forEach((b, i) => { b.className = 'box' + (i < t ? ' done' : i === t ? ' hi' : ''); });
    $('pipeText').textContent = t < 3 ? 'The engine builds the hash table.' : t < 6 ? 'The engine probes the hash table.' : 'Done.';
    if (t++ >= 6) clearInterval(timer);
  };
  tick();
  timer = setInterval(tick, 700);
};

/* selection vector */
const ages = [25, 41, 17, 33, 58, 29, 36, 12];
function select() {
  const min = +$('age').value;
  $('ageVal').textContent = min;
  $('values').innerHTML = '';
  $('sel').innerHTML = '';
  ages.forEach((a, i) => {
    el('div', {className: 'cell' + (a > min ? ' hi' : ' dim'), innerHTML: `${a}<small>pos ${i}</small>`}, $('values'));
    if (a > min) el('div', {className: 'cell', textContent: i}, $('sel'));
  });
  if (!$('sel').children.length) el('span', {className: 'mute', textContent: 'empty'}, $('sel'));
}
$('age').oninput = select;
select();

/* factorization */
const ins = ['f1', 'f2', 'f3'], outs = ['g1', 'g2', 'g3'];
const chips = a => a.map(v => `<span class="cell">${v}</span>`).join('');
function fact(flat) {
  $('flatBtn').classList.toggle('on', flat);
  $('flatBtn').setAttribute('aria-pressed', flat);
  $('factBtn').classList.toggle('on', !flat);
  $('factBtn').setAttribute('aria-pressed', !flat);
  $('fact').innerHTML = flat
    ? `<div class="cells">${chips(ins.flatMap(i => outs.map(o => i + ' · ' + o)))}</div><p>9 rows, 18 values.</p>`
    : `<div class="cells">${chips(ins)} <b>&times;</b> ${chips(outs)}</div><p>6 values describe the same 9 rows. <code>count(*)</code> is 3 &times; 3.</p>`;
}
$('flatBtn').onclick = () => fact(true);
$('factBtn').onclick = () => fact(false);
fact(true);
