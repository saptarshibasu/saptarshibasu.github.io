/* page states */
const states = ['EVICTED', 'LOCKED', 'UNLOCKED', 'MARKED'];
const moves = {
  'pin': {EVICTED: ['LOCKED', 'The thread read the page from disk into memory and locked it.'], UNLOCKED: ['LOCKED', 'The page is already in memory. The thread only locks it.'], MARKED: ['LOCKED', 'The page is still in memory. The thread only locks it.']},
  'unpin': {LOCKED: ['UNLOCKED', 'The thread released the page. It stays in memory.']},
  'optimistic read': {UNLOCKED: ['UNLOCKED', 'The thread reads without a lock, and then checks that the version did not change.'], MARKED: ['UNLOCKED', 'A thread used the page again, so the mark is removed.']},
  'eviction pass': {UNLOCKED: ['MARKED', 'The page now has a mark. The next eviction pass can remove it.'], MARKED: ['EVICTED', 'The buffer manager writes the page to the file if it changed. It then removes the page from memory.']}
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
  ['1. Evict cached pages', 'The thread evicts up to 64 pages at a time. If a page changed, the thread writes it to the file first. If a query read a page recently, the thread only marks it.'],
  ['2. Spill rows of a load', 'This step helps only during a load of relationships. It is the first step if more than half of the pool is query memory. Without this order, the engine would evict the few cached pages many times.'],
  ['3. Empty other caches', 'The engine removes caches that it can build again.'],
  ['4. Wait', 'Another thread can free memory soon. The thread waits 5 milliseconds and tries again, two times.'],
  ['5. Fail', 'The query fails with an error and rolls back. The database continues to run.']
];
choices($('need'), need.map(n => n[0]), i => { $('needText').textContent = need[i][1]; });
