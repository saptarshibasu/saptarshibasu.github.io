/* The front page: the list of databases, and one topic in all of them. Everything comes from databases.js and
   contents.js. A new database adds one row to each list. */
const contentsOf = d => CONTENTS[d.id] || {}; // a new database is not in contents.js yet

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
  el('p', {className: 'mute', textContent: `${Object.keys(contentsOf(d)).length} pages · ${d.version}`}, row);
  if (!d.repo) return;
  const found = await repoDetails(d.repo);
  if (found?.description) summary.textContent = found.description;
});

// one topic at a time, with the page of each database that has it
{
  const pick = $('topic'), list = $('answers'), without = $('without');
  const has = (d, file) => file in contentsOf(d);
  GROUPS.forEach(([name]) => {
    const topics = TOPICS.filter(t => t[2] === name && DATABASES.some(d => has(d, t[0])));
    if (!topics.length) return;
    const group = el('optgroup', {label: name}, pick);
    topics.forEach(([file, title]) => el('option', {value: file, textContent: title}, group));
  });
  const show = () => {
    list.innerHTML = '';
    DATABASES.filter(d => has(d, pick.value)).forEach(d => {
      const row = el('li', {}, list);
      el('span', {textContent: d.name}, row);
      el('a', {href: `${d.id}/${pick.value}`, textContent: contentsOf(d)[pick.value][0]}, row);
    });
    const others = DATABASES.filter(d => !has(d, pick.value)).map(d => d.name);
    without.textContent = others.length ? `No page on this topic: ${others.join(', ')}.` : '';
  };
  pick.value = 'memory.html';
  if (!pick.value) pick.selectedIndex = 0;
  pick.onchange = show;
  addEventListener('pageshow', show); // after Back, the browser can show the earlier choice
  show();
}
