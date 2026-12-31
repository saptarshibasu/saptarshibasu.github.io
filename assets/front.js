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

DATABASES.forEach(async d => {
  const row = el('li', {}, $('dbs')), text = el('div', {}, row);
  el('a', {href: `${d.id}/index.html`, textContent: d.name}, el('h3', {}, text));
  const summary = el('p', {textContent: d.summary}, text);
  el('p', {className: 'mute', textContent: `${d.version} · ${d.source.split('/').pop().slice(0, 7)} · ${dateOf(d, 'short')}`, title: 'Version, commit and its date'}, row);
  if (!d.repo) return;
  const found = await repoDetails(d.repo);
  if (found?.description) summary.textContent = found.description;
});
