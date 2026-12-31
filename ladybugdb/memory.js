/* page states */
const states = ['EVICTED', 'LOCKED', 'UNLOCKED', 'MARKED'];
const moves = {
  'pin': {EVICTED: ['LOCKED', 'Read from disk into a frame and locked.'], UNLOCKED: ['LOCKED', 'Already in memory: just lock it.'], MARKED: ['LOCKED', 'Still in memory: just lock it.']},
  'unpin': {LOCKED: ['UNLOCKED', 'Released. It stays cached.']},
  'optimistic read': {UNLOCKED: ['UNLOCKED', 'Read without locking, then check the version did not change.'], MARKED: ['UNLOCKED', 'The mark is cleared: the page was used again.']},
  'eviction pass': {UNLOCKED: ['MARKED', 'Second chance: marked, not yet removed.'], MARKED: ['EVICTED', 'Flushed if dirty, then removed from memory.']}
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
drawPage('The page is only on disk. Pin it.');

/* what a thread does when the pool is full */
const need = [
  ['1. Evict cached pages', 'Up to 64 pages at a time. A page is written to the file first if it was changed. A page that was read recently gets a second chance and is only marked.'],
  ['2. Spill rows that are being loaded', 'This comes first when more than half of the pool is query memory, so that the few cached pages are not thrown out again and again. It only helps while relationships are being loaded.'],
  ['3. Empty other caches', 'Caches that can be built again are dropped.'],
  ['4. Wait a moment', 'Another thread may be about to give memory back. The thread waits 5 milliseconds and tries again, twice.'],
  ['5. Give up', 'The query fails with an error and is rolled back. The database keeps running.']
];
choices($('need'), need.map(n => n[0]), i => { $('needText').textContent = need[i][1]; });
