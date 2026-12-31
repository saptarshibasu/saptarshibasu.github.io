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

/* morsels */
let morselTimer;
function resetMorsels() {
  $('morsels').innerHTML = '';
  for (let i = 0; i < 12; i++) el('div', {className: 'cell', textContent: 'M' + i}, $('morsels'));
  $('threads').innerHTML = '';
  for (let t = 1; t <= 3; t++) el('div', {className: 'lane', innerHTML: `<b>Thread ${t}</b><span class="row"></span>`}, $('threads'));
}
$('run').onclick = () => {
  clearInterval(morselTimer);
  resetMorsels();
  const cost = [1, 2, 3], busy = [0, 0, 0];
  let next = 0;
  morselTimer = setInterval(() => {
    busy.forEach((b, t) => {
      if (b > 0) busy[t]--;
      if (busy[t] === 0 && next < 12) {
        el('span', {className: 'cell', textContent: 'M' + next}, $('threads').children[t].lastChild);
        $('morsels').children[next++].classList.add('dim');
        busy[t] = cost[t];
      }
    });
    if (next >= 12) clearInterval(morselTimer);
  }, 450);
};
resetMorsels();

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
