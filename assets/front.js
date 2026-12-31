/* The front page: one row for each database, from databases.js. */

// The description comes from GitHub, saved for a day in the browser
// because GitHub limits how often one visitor may ask. databases.js is the fallback.
const DAY = 24 * 60 * 60 * 1000;
async function repoDetails(repo) {
  const key = 'repo:' + repo;
  let old = null;
  try { old = JSON.parse(saved(key)); } catch {}
  if (old && Date.now() - old.at < DAY) return old;
  try {
    const r = await fetch('https://api.github.com/repos/' + repo);
    if (!r.ok) return old;
    const {description} = await r.json();
    const fresh = {description, at: Date.now()};
    save(key, JSON.stringify(fresh));
    return fresh;
  } catch {
    return old;
  }
}

// The databases as a grid, or as a list. The choice stays in the browser.
const VIEWS = {
  grid: ['Grid', '<path d="M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z"/>'],
  list: ['List', '<path d="M3 5h14M3 10h14M3 15h14"/>']
};
function showView(name) {
  $('dbs').classList.toggle('grid', name === 'grid');
  [...$('views').children].forEach(b => b.setAttribute('aria-pressed', b.value === name));
}
Object.entries(VIEWS).forEach(([name, [title, icon]]) => {
  const b = el('button', {type: 'button', value: name, title, ariaLabel: title, innerHTML: `<svg viewBox="0 0 20 20" aria-hidden="true">${icon}</svg>`}, $('views'));
  b.onclick = () => { save('view', name); showView(name); };
});
showView(saved('view') === 'list' ? 'list' : 'grid');

DATABASES.forEach(async d => {
  const row = el('li', {}, $('dbs')), text = el('div', {}, row);
  el('a', {href: `${d.id}/index.html`, textContent: d.name}, el('h3', {}, text));
  const summary = el('p', {textContent: d.summary}, text);
  el('p', {className: 'mute', textContent: `${d.version} · ${d.source.split('/').pop().slice(0, 7)} · ${dateOf(d, 'short')}`, title: 'Version, commit and its date'}, row);
  if (!d.repo) return;
  const found = await repoDetails(d.repo);
  if (found?.description) summary.textContent = found.description;
});
