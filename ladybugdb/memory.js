/* a pool with eight places. A number is a page, q is memory of the query */
const pools = [[3, 7, 12, 20, 0, 0, 0, 0], [3, 7, 12, 20, 'q', 'q', 'q', 'q'], [3, 7, 12, 20, 'q', 'q', 'q', 'q'],
  ['q', 'q', 12, 20, 'q', 'q', 'q', 'q'], ['q', 'q', 'q', 'q', 'q', 'q', 'q', 'q']];
const notes = ['Four places are free', 'The pool is full', 'The query asks for two more places', 'Pages 3 and 7 are now only in the data file', 'The query asks for one more place: refused'];
const fig = steps($('figure'), {
  names: ['Next: a query', 'Next: more memory', 'Next: remove copies', 'Next: still more'],
  draw: i => {
    places.innerHTML = '';
    pools[i].forEach((what, p) => el('div', {
      className: 'cell' + (what === 'q' ? ' on' : what ? '' : ' free') + (i && pools[i - 1][p] !== what ? ' changed' : ''),
      innerHTML: what === 'q' ? '<b>query</b><small>hash table</small>' : what ? `<b>page ${what}</b><small>copy</small>` : 'free<small>&nbsp;</small>'
    }, places));
    note.textContent = notes[i];
  }
});
el('p', {className: 'label', innerHTML: '<b>Buffer pool</b>'}, fig.picture);
const places = el('div', {className: 'cells fourths'}, fig.picture);
const note = el('p', {className: 'label'}, fig.picture);
fig.show(0);


/* page states */
const states = ['EVICTED', 'LOCKED', 'UNLOCKED', 'MARKED'];
const moves = {
  'pin': {EVICTED: ['LOCKED', 'The thread read the page from disk into memory and locked it.'], UNLOCKED: ['LOCKED', 'The page is already in memory. The thread only locks it.'], MARKED: ['LOCKED', 'The page is still in memory. The thread only locks it.']},
  'unpin': {LOCKED: ['UNLOCKED', 'The thread released the page. It stays in memory.']},
  'read without a lock': {UNLOCKED: ['UNLOCKED', 'The thread reads without a lock, and then checks that the version did not change.'], MARKED: ['UNLOCKED', 'A thread used the page again, so the mark is removed.']},
  'eviction pass': {UNLOCKED: ['MARKED', 'The page now has a mark. The next eviction pass can remove it.'], MARKED: ['EVICTED', 'If the page changed, the buffer manager first writes it to its file: the data file or the shadow file. It then removes the page from memory.']}
};
let page = 'EVICTED';
function drawPage(text) {
  $('pageStates').innerHTML = states.map(n => `<span class="box${n === page ? ' hi' : ''}">${n}</span>`).join('');
  $('pageText').textContent = text;
  [...$('pageActions').children].forEach(b => { b.disabled = !moves[b.textContent][page]; });
}
Object.keys(moves).forEach(name => {
  el('button', {textContent: name}, $('pageActions')).onclick = () => {
    const [to, why] = moves[name][page];
    page = to;
    drawPage(why);
  };
});
drawPage('The page is only on disk. Choose pin.');

/* what a thread does when the pool is full */
const need = [
  ['1. Evict cached pages', 'The thread removes up to 64 pages from memory at a time. If a page changed, the thread first writes it to its file: the data file or the shadow file. If a query read a page recently, the thread only marks it.'],
  ['2. Spill rows of a load', 'This step helps only during a load of relationships. It is the first step if more than half of the pool is query memory. Without this order, the engine would evict the few cached pages many times.'],
  ['3. Empty other caches', 'The engine removes the hash indexes that it made only in memory, for queries on tables without a stored index. A later query can build them again.'],
  ['4. Wait', 'Another thread can free memory soon. The thread waits 5 milliseconds and tries again, two times.'],
  ['5. Fail', 'The query fails with an error and rolls back. The database continues to run.']
];
choices($('need'), need.map(n => n[0]), i => { $('needText').textContent = need[i][1]; });
