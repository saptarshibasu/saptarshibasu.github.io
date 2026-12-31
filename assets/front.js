/* The front page: everything on it comes from databases.js and contents.js. */
const contentsOf = d => CONTENTS[d.id] || {}; // a new database is not in contents.js yet
const pagesOf = d => Object.keys(contentsOf(d));
const sectionsOf = d => Object.values(contentsOf(d)).reduce((n, [, ...sections]) => n + sections.length, 0);
const question = (d, file) => contentsOf(d)[file][0];
const written = (d, file) => file in contentsOf(d);
const sourcesOf = d => SOURCE_FILES[d.id] || 0;
const sum = f => DATABASES.reduce((n, d) => n + f(d), 0);
const counts = (box, list) => list.forEach(([n, text]) => {
  const item = el('li', {}, box);
  el('b', {textContent: n.toLocaleString('en-US')}, item);
  item.append(' ' + text);
});

DATABASES.forEach(d => el('a', {href: `${d.id}/index.html`, textContent: `Start with ${d.name}`}, $('go')));
counts($('count'), [[sum(d => pagesOf(d).length), 'interactive pages'], [sum(sectionsOf), 'sections in depth'], [sum(sourcesOf), 'source files linked']]);

// the path of one request: the parts that this database has, each with its question
{
  const row = el('div', {className: 'mode'}, $('anatomy'));
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Database');
  const list = el('ol', {}, $('anatomy'));
  const buttons = DATABASES.map(d => el('button', {type: 'button', textContent: d.name, onclick: () => show(d)}, row));
  function show(d) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', DATABASES[i] === d));
    list.innerHTML = '';
    REQUEST_PATH.filter(file => written(d, file)).forEach(file => {
      const a = el('a', {href: `${d.id}/${file}`}, el('li', {}, list));
      el('b', {textContent: TOPICS.find(t => t[0] === file)[1]}, a);
      el('span', {textContent: question(d, file)}, a);
    });
  }
  show(DATABASES[0]);
}

// every topic: one row, one column for each database
{
  const table = $('compare'), head = el('tr', {}, el('thead', {}, table)), body = el('tbody', {}, table);
  el('th', {textContent: 'Topic'}, head);
  DATABASES.forEach(d => el('th', {textContent: d.name}, head));
  GROUPS.forEach(([name]) => {
    const topics = TOPICS.filter(t => t[2] === name && DATABASES.some(d => written(d, t[0])));
    if (!topics.length) return;
    el('th', {textContent: name, colSpan: DATABASES.length + 1}, el('tr', {className: 'group'}, body));
    topics.forEach(([file, title]) => {
      const row = el('tr', {}, body);
      el('th', {textContent: title, scope: 'row'}, row);
      DATABASES.forEach(d => {
        const cell = el('td', {}, row);
        if (!written(d, file)) return el('small', {textContent: d.pages.some(page => page[0] === file) ? 'Not written yet' : 'Not a part of this engine'}, cell);
        el('a', {href: `${d.id}/${file}`, textContent: question(d, file)}, cell);
        const parts = (d.parts || {})[file] || [[file]];
        const n = parts.reduce((k, [f]) => k + (contentsOf(d)[f] || [0]).length - 1, 0);
        if (n > 1) el('small', {textContent: `${n} sections` + (parts.length > 1 ? ` on ${parts.length} pages` : '')}, cell);
      });
    });
  });
}

// Description and repository link come from GitHub, saved for a day in the browser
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
    const {description, html_url} = await r.json();
    const fresh = {description, url: html_url, at: Date.now()};
    save(key, JSON.stringify(fresh));
    return fresh;
  } catch {
    return old;
  }
}

DATABASES.forEach(async d => {
  const card = el('div', {className: 'card'}, $('dbs'));
  el('a', {href: `${d.id}/index.html`, textContent: d.name}, el('h3', {}, card));
  const summary = el('p', {textContent: d.summary}, card);
  const list = [[pagesOf(d).length, 'pages'], [sectionsOf(d), 'sections in depth'], [sourcesOf(d), 'source files']];
  if (d.start) list.unshift([d.start.length, 'first lessons']);
  counts(el('ul', {className: 'count'}, card), list);
  drawDeep(d, card, d.id + '/');
  const planned = d.pages.filter(page => page[4]).length;
  const line = el('p', {className: 'mute', textContent: `Version ${d.version}` + (planned ? `, ${planned} topics not written yet` : '')}, card);
  if (!d.repo) return;
  line.append(' · ');
  const link = el('a', {href: 'https://github.com/' + d.repo, textContent: 'github.com/' + d.repo}, line);
  const found = await repoDetails(d.repo);
  if (found?.description) summary.textContent = found.description;
  if (found?.url?.startsWith('https://github.com/')) {
    link.href = found.url;
    link.textContent = found.url.slice('https://'.length);
  }
});
