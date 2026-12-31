/* rows on a timeline: name, time of the insert, time of the delete */
const versions = [['Alice', 1, null], ['Bob', 2, 6], ['Carol', 4, null], ['Dan', 8, null]];
// for each step: the present time, and the start of the reader
const moments = [[5, 5], [6, 5], [7, 7], [10, 7]];
let step = 0, now = 5, start = 5;
const fig = steps($('figure'), {
  names: ['Next: delete Bob', 'Next: a new reader', 'Show me'],
  guess: {
    at: 2,
    answers: [
      ['Yes, the row is still there', '<b>No.</b> The row is there for older readers. The delete at 6 is before the start at 7, so the new reader does not see Bob.'],
      ['No, the delete was earlier', '<b>✓ Yes.</b> The delete at 6 is before the start at 7. The older reader still sees Bob, and the new one does not.']
    ],
    shown: 'No. The delete at 6 is before the start at 7. The older reader still sees Bob, and the new one does not.'
  },
  draw: i => { step = i; [now, start] = moments[i]; slider.value = start; slider.disabled = i < 3; draw(); }
});
const bars = el('div', {className: 'bars'}, fig.picture);
const lines = versions.map(([name]) => {
  el('b', {textContent: name}, bars);
  const track = el('div', {className: 'track'}, bars);
  track.setAttribute('aria-hidden', 'true');
  return [track, el('span', {className: 'verdict'}, bars)];
});
el('div', {className: 'axis', innerHTML: '<span>time 0</span><span>5</span><span>10</span>'}, bars);
el('label', {htmlFor: 'ts', textContent: 'Reader'}, bars);
const slider = el('input', {type: 'range', id: 'ts', min: 0, max: 10}, bars);
slider.setAttribute('aria-label', 'Start time of the reader');
const said = el('span', {className: 'verdict'}, bars);
slider.oninput = () => { start = +slider.value; now = Math.max(now, start); draw(); };
function draw() {
  said.innerHTML = `starts at time <b>${start}</b>`;
  versions.forEach(([name, ins, del], i) => {
    const [track, verdict] = lines[i], gone = del !== null && del <= now;
    const sees = ins <= start && !(del !== null && del <= start), asked = step === 2 && name === 'Bob';
    track.className = 'track' + (sees && !asked ? ' on' : '');
    track.innerHTML = (ins <= now ? `<i style="--at:${ins};--to:${gone ? del : now}"></i>` : '') + `<u style="--at:${start}"></u>`;
    verdict.innerHTML = asked ? '<b>?</b>' : sees ? '<b>✓ visible</b>' + (gone ? ', deleted later' : '')
      : ins > start ? '✗ hidden: ' + (ins > now ? 'no row yet' : 'inserted later') : '✗ hidden: deleted before';
  });
}
fig.show(0);

/* the four steps of a commit: where the change is */
const places = [['Private memory', 'only this transaction'], ['Shared log', 'on disk'], ['Shared memory', 'visible to others'], ['Data file', 'on disk']];
const holds = [[1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1]];
const commit = steps($('commitFigure'), {
  names: ['Next: log', 'Next: publish', 'Next: checkpoint'],
  draw: i => {
    boxes.innerHTML = '';
    places.forEach(([name, note], p) => el('div', {
      className: 'cell' + (holds[i][p] ? ' on' : ' free') + (holds[i][p] && !(i && holds[i - 1][p]) ? ' changed' : ''),
      innerHTML: `<b>${name}</b><small>${note}</small><small>${holds[i][p] ? '✓ has the change' : 'no change here'}</small>`
    }, boxes));
  }
});
const boxes = el('div', {className: 'cells'}, commit.picture);
commit.show(0);

ask($('check1'), [
  ['Yes', 'The view of a reader does not change. The delete at 6 is after its start at 5.', true],
  ['No', 'A new reader does not see Bob. This one started at 5, before the delete, so its view stays the same.']
]);
ask($('check2'), [
  ['It waits for the first one', 'LadybugDB does not make it wait. The second transaction gets a write-write conflict.'],
  ['A write-write conflict', 'The second transaction cannot see the first change, so it must not replace it. The first transaction keeps its change.', true],
  ['Both changes are kept', 'Then one change would be lost without a message. The second transaction gets a conflict instead.']
]);
