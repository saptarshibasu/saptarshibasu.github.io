// Shared by every page: small helpers, then the navigation built from databases.js.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, parent) => {
  const e = Object.assign(document.createElement(tag), props);
  if (parent) parent.appendChild(e);
  return e;
};
const only = (box, btn) => [...box.children].forEach(c => {
  c.classList.toggle('on', c === btn);
  if (c.tagName === 'BUTTON') c.setAttribute('aria-pressed', c === btn);
});
// Builds a row of choice buttons and selects the first one.
function choices(box, labels, pick) {
  labels.forEach((label, i) => {
    const b = el('button', {textContent: label}, box);
    b.onclick = () => { only(box, b); pick(i); };
  });
  box.querySelector('button').click();
}

// Overview: the path of one request, then every group with its topics and what each answers.
function drawMap(pages, box, groups = $('mapTopics') || box) {
  const topic = (parent, [file, title, , , planned]) => planned
    ? el('span', {className: 'planned', textContent: title}, parent)
    : el('a', {href: file, textContent: title}, parent);
  const path = REQUEST_PATH.map(f => pages.find(([file]) => file === f)).filter(Boolean);
  if (path.length > 1) {
    el('p', {textContent: 'The main path of one request, from the application downwards.'}, box);
    const row = el('ol', {className: 'path'}, box);
    path.forEach(page => topic(el('li', {}, row), page));
  }
  GROUPS.forEach(([name, about]) => {
    const topics = pages.filter(page => page[2] === name);
    if (!topics.length) return;
    const layer = el('div', {className: 'layer'}, groups);
    const head = el('div', {}, layer);
    el('b', {textContent: name}, head);
    el('span', {textContent: about, className: 'mute'}, head);
    const list = el('ul', {}, layer);
    topics.forEach(page => {
      const item = el('li', {}, list);
      topic(item, page);
      el('span', {textContent: page[3], className: 'mute'}, item);
    });
  });
  if (pages.some(page => page[4])) el('p', {className: 'mute', textContent: 'Dashed line: not written yet.'}, box);
}

// The address of a section inside its page.
const slug = text => 's-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Links for readers with experience: straight to one mechanism.
function drawDeep(db, box, folder = '') {
  if (!db.deep) return;
  el('p', {className: 'label', innerHTML: '<b>Go straight to a mechanism</b>'}, box);
  const list = el('ul', {className: 'deep'}, box);
  db.deep.forEach(([href, text]) => el('a', {href: folder + href, textContent: text}, el('li', {}, list)));
}

// Search in all pages: titles and sections (contents.js), then the text (words.js). Both load at the first use.
const load = src => new Promise((done, fail) => {
  document.head.append(Object.assign(document.createElement('script'), {src, onload: done, onerror: fail}));
});
// The words of a search: without those that say nothing, and with names such as C++ and B+ tree as one word.
const QUIET = new Set('a an and are can do does for how i in is it level of on or the to what when where which who why with work works'.split(' '));
function wordsOf(text) {
  const all = text.toLowerCase().replaceAll('c++', ' cpp ').replace(/\bb\s*[-+*]*\s*trees?\b/g, ' btree ').split(/[^a-z0-9_]+/).filter(Boolean);
  const useful = all.filter(w => w.length > 1 && !QUIET.has(w));
  return useful.length ? useful : all;
}
let searchBox;
async function openSearch(root, id) {
  if (searchBox) {
    if (!searchBox.open) searchBox.showModal();
    return searchBox.querySelector('input').select();
  }
  searchBox = el('dialog', {className: 'search'}, document.body);
  searchBox.setAttribute('aria-label', 'Search');
  const input = el('input', {type: 'search', placeholder: 'Search, for example: join, spill, checkpoint', autocomplete: 'off'}, searchBox);
  input.setAttribute('aria-label', 'Search all pages');
  const list = el('ul', {}, searchBox), note = el('p', {className: 'mute'}, searchBox);
  note.setAttribute('role', 'status');
  searchBox.onclick = e => { if (e.target === searchBox || e.target.closest('a')) searchBox.close(); };
  searchBox.showModal();
  const all = [];
  try {
    if (typeof CONTENTS === 'undefined') await load(root + 'assets/contents.js');
    if (typeof WORDS === 'undefined') await load(root + 'assets/words.js');
    [...DATABASES].sort((a, b) => (b.id === id) - (a.id === id)).forEach(d => Object.entries(CONTENTS[d.id] || {}).forEach(([file, [title, ...sections]]) => {
      const topic = Object.keys(d.parts || {}).find(t => d.parts[t].some(([f]) => f === file)) || file;
      const name = (d.pages.find(p => p[0] === topic) || ['', ''])[1];
      const inside = WORDS[d.id][file];
      const add = (text, hash, i) => all.push({text, inside: ' ' + inside[i], href: `${root}${d.id}/${file}${hash}`, where: `${d.name} · ${hash ? title : name}`, words: ` ${text} ${name} ${d.name} ${(d.deep || []).filter(([to]) => to === file + hash).map(x => x[1])}`.toLowerCase().replaceAll('c++', 'cpp').replace(/[^a-z0-9_]+/g, ' '), main: !hash});
      add(title, '', 0);
      sections.forEach((s, i) => { const [text, own] = [].concat(s); add(text, '#' + (own || slug(text)), i + 1); });
    }));
  } catch {
    note.textContent = 'The list of pages did not load. Close this and try again.';
    searchBox.onclose = () => { searchBox.remove(); searchBox = null; };
    return;
  }
  const draw = () => {
    const words = wordsOf(input.value);
    // a word in the name counts most, then one inside a longer word, then one in the text
    const exact = (x, w) => x.words.includes(' ' + w) ? 9 : w.length > 3 && x.words.includes(w) ? 3 : x.inside.includes(' ' + w) ? 1 : 0;
    // "indexes" also finds "index", and "shuffle" the word that the pages use for it
    const forms = w => [w, w.length > 4 && w.replace(/(?<=x|ch|sh)es$|(?<!s)s$/, '')].filter(Boolean);
    const other = w => forms(w).map(f => ALSO_CALLED[f]).find(Boolean);
    const points = (x, w) => Math.max(...forms(w).map(f => exact(x, f)), other(w) ? exact(x, other(w)) : 0);
    const rated = all.map(x => [words.map(w => points(x, w)), x]);
    // if no section has all the words, show those that have some
    const some = words.length > 1 && !rated.some(([p]) => p.every(Boolean));
    const hits = rated.filter(([p, x]) => words.length ? (some ? p.some(Boolean) : p.every(Boolean)) : x.main && x.href.includes(`/${id || ''}`))
      .map(([p, x]) => [p.reduce((a, b) => a + b, 0), x]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    list.innerHTML = '';
    hits.slice(0, 40).forEach(x => {
      const a = el('a', {href: x.href}, el('li', {}, list));
      el('span', {textContent: x.text}, a);
      el('small', {textContent: x.where}, a);
    });
    const added = [...new Set(words.map(other).filter(Boolean))];
    note.textContent = (hits.length ? `${hits.length} ${hits.length > 1 ? 'results' : 'result'}` : 'No result. Use another word.')
      + (some && hits.length ? ' with a part of these words.' : '')
      + (added.length ? ` Also searched for: ${added.join(', ')}.` : '');
  };
  input.oninput = draw;
  searchBox.onkeydown = e => {
    const links = [...list.querySelectorAll('a')], i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); links[Math.min(i + 1, links.length - 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
    if (e.key === 'Enter' && e.target === input && links[0]) links[0].click();
  };
  draw();
}

(() => {
  // a database page sets <html data-db="its id">; its folder is one level down
  const page = document.documentElement, id = page.dataset.db;
  const db = DATABASES.find(d => d.id === id);
  const root = id ? '../' : '';
  const button = (parent, props, icon) => {
    const b = el('button', {type: 'button', ...props}, parent);
    if (icon) b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">${icon}</svg>` + b.innerHTML;
    return b;
  };

  // the bar at the top: home, the database, search and the theme
  const bar = el('div', {className: 'sitebar'}), content = document.querySelector('main');
  if (!content.id) content.id = 'content';
  content.tabIndex = -1;
  document.body.prepend(el('a', {className: 'skip', href: '#' + content.id, textContent: 'Skip to the content'}), bar);
  const home = el('a', {href: root + 'index.html', className: 'home'}, bar);
  el('img', {src: root + 'assets/icon.svg', alt: ''}, home);
  el('span', {textContent: 'Database internals'}, home);
  const tools = el('div', {className: 'tools'}, bar);
  const find = button(tools, {className: 'find', innerHTML: '<span>Search</span><kbd>/</kbd>'}, '<circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2 17 17"/>');
  find.setAttribute('aria-label', 'Search all pages');
  find.onclick = () => openSearch(root, id);
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      openSearch(root, id);
    }
  });
  const theme = button(tools, {className: 'icon'});
  theme.hidden = !CSS.supports('color', 'light-dark(#000, #fff)'); // an older browser has the light theme only
  const system = matchMedia('(prefers-color-scheme:dark)');
  const isDark = () => page.dataset.theme ? page.dataset.theme === 'dark' : system.matches;
  const drawTheme = () => {
    theme.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">${isDark()
      ? '<circle cx="10" cy="10" r="3.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4"/>'
      : '<path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5z"/>'}</svg>`;
    theme.title = isDark() ? 'Use the light theme' : 'Use the dark theme';
    theme.setAttribute('aria-label', theme.title);
  };
  theme.onclick = () => {
    page.dataset.theme = isDark() ? 'light' : 'dark';
    save('theme', page.dataset.theme);
    drawTheme();
  };
  system.addEventListener('change', drawTheme);
  drawTheme();

  const foot = el('footer', {}, document.body);
  el('span', {textContent: 'Unofficial study notes, mostly generated by AI under human guidance. Not affiliated with or endorsed by any project or vendor shown. No warranty. '}, foot);
  el('a', {href: root + 'disclaimer.html', textContent: 'Disclaimer and licences'}, foot);
  if (!db) return;

  page.classList.add('shell');
  const current = location.pathname.split('/').pop() || 'index.html';
  const pick = el('select', {}, el('label', {}, bar));
  home.after(pick.parentElement);
  pick.setAttribute('aria-label', 'Database');
  DATABASES.forEach(d => el('option', {value: d.id, textContent: d.name, selected: d === db}, pick));
  // the topic this page belongs to: itself, or the one it is a part of
  const parts = db.parts || {};
  const topic = Object.keys(parts).find(t => parts[t].some(([file]) => file === current)) || current;
  const entry = db.pages.find(([file]) => file === topic);
  // the page of another database on the same topic
  const same = other => {
    const has = f => other.pages.some(([file, , , , planned]) => file === f && !planned);
    const inParts = Object.values(other.parts || {}).some(list => list.some(([file]) => file === current));
    return has(current) || inParts ? current : has(topic) ? topic : '';
  };
  // after Back, the browser can show the earlier choice
  addEventListener('pageshow', () => { pick.value = id; });
  pick.onchange = () => {
    const other = DATABASES.find(d => d.id === pick.value);
    location.href = `../${other.id}/${same(other) || 'index.html'}`;
  };

  if ($('map')) {
    drawMap(db.pages, $('map'));
    drawDeep(db, $('map'));
  }

  // the exact commit is on the Overview only: every source link on the other pages leads to it
  if (current === 'index.html') {
    const basis = $('basis') || el('p', {className: 'basis'}, document.querySelector('header h1').parentElement);
    basis.append(`Version ${db.version}, commit `);
    const commit = (repo, hash) => el('a', {href: `https://github.com/${repo}/commit/${hash}`, textContent: hash}, basis);
    commit(db.repo, db.source.split('/').pop());
    basis.append(` of ${new Date(db.date + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'})}`);
    (db.also || []).forEach(([repo, hash]) => {
      basis.append(`, ${repo} commit `);
      commit(repo, hash);
    });
  }

  const about = el('p', {textContent: `Diagrams are simplified. The linked source is the reference. The ${db.name} pages describe version ${db.version}. `}, foot);
  el('a', {href: db.source, textContent: 'Source code of that version'}, about);
  about.append(' · ');
  el('a', {href: 'NOTICE.txt', textContent: `${db.name} licence notice`}, about);

  // the side menu: the lessons in order, then every topic with its parts
  const start = db.start || [], at = start.findIndex(([file]) => file === current);
  const box = $('tabs'), nav = box.parentElement;
  box.className = 'menu';
  const link = (list, file, text) => {
    const a = el('a', {href: file, textContent: text}, list);
    if (file === current) a.setAttribute('aria-current', 'page');
  };
  if (start.length) {
    const lessons = el('details', {open: at >= 0}, box);
    el('summary', {innerHTML: `<b>Start here</b> <small>${at < 0 ? `${start.length} lessons` : `${at + 1} of ${start.length}`}</small>`}, lessons);
    const list = el('ol', {}, lessons);
    start.forEach(([file, question]) => link(el('li', {}, list), file, question));
  }
  const files = [];
  [...new Set(db.pages.map(p => p[2]))].forEach(group => {
    el('b', {textContent: group}, box);
    const list = el('ul', {}, box);
    db.pages.filter(p => p[2] === group).forEach(([file, title, , , planned]) => {
      const item = el('li', {}, list);
      if (planned) return el('span', {className: 'planned', textContent: `${title} (not written yet)`}, item);
      files.push([file, title]);
      link(item, file, title);
      const more = (parts[file] || []).filter(([f]) => f !== file);
      if (!more.length) return;
      const inner = el('ul', {}, item);
      more.forEach(p => { files.push(p); link(el('li', {}, inner), ...p); });
    });
  });
  // on a small screen a button opens the menu over the page
  const open = button(bar, {className: 'icon toMenu'}, '<path d="M3 6h14M3 10h14M3 14h14"/>');
  home.before(open);
  open.setAttribute('aria-label', 'Topics');
  const behind = [...document.querySelectorAll('header, main, footer')];
  const showMenu = on => {
    const was = nav.classList.contains('open');
    nav.classList.toggle('open', on);
    open.setAttribute('aria-expanded', on);
    // the page behind the menu does not move and takes no focus
    page.classList.toggle('locked', on);
    behind.forEach(e => { e.inert = on; });
    if (on) (box.querySelector('[aria-current]') || box.querySelector('a, summary')).focus();
    else if (was) open.focus();
  };
  showMenu(false);
  matchMedia('(min-width:960px)').addEventListener('change', () => showMenu(false));
  open.onclick = e => { e.stopPropagation(); showMenu(!nav.classList.contains('open')); };
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) showMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) showMenu(false); });
  const here = box.querySelector('[aria-current]:not(ol *)') || box.querySelector('[aria-current]');
  if (here && here.offsetTop + here.offsetHeight > nav.clientHeight) nav.scrollTop = here.offsetTop - nav.clientHeight / 2;

  // below the title: the name of the topic, or the other parts of it. A lesson has its own line, with the time
  // to read. A page without this line gets the question of the topic
  const header = document.querySelector('header'), main = document.querySelector('main');
  const own = header.querySelector('.meta'), meta = own || el('p', {className: 'meta'}, header);
  if (entry && current !== 'index.html') {
    const row = el('p', {className: 'crumb'});
    header.prepend(row);
    el('span', {textContent: entry[2]}, row);
    const names = parts[topic] || [[topic, entry[1]]];
    names.forEach(([file, title]) => file === current ? el('b', {textContent: names.length > 1 && file === topic ? `${entry[1]}: ${title}` : title}, row)
      : el('a', {href: file, textContent: title}, row));
    if (!own) el('span', {textContent: entry[3]}, meta);
  }

  // every section and every box gets an address, for the list of the page and for the search
  const boxes = [...main.querySelectorAll(':scope>details')];
  const heads = [...main.querySelectorAll(':scope>h2, :scope>details')];
  const nameOf = e => (e.tagName === 'H2' ? e : e.querySelector('summary')).textContent.trim();
  heads.forEach(e => { if (!e.id) e.id = slug(nameOf(e)); });

  // how much is on this page, and the reading mode: guided, or everything open and no questions
  const links = new Set([...main.querySelectorAll('a[href*="/blob/"], a[href*="/tree/"]')].map(a => a.href.split('#')[0])).size;
  const deep = meta.querySelector('a[href="#details"]');
  if (deep && boxes.length) deep.textContent = `In depth: ${boxes.length} ${boxes.length > 1 ? 'sections' : 'section'}${links ? `, ${links} source ${links > 1 ? 'files' : 'file'}` : ''}`;
  // where the window is too narrow for the list beside the text, it opens from a button below the title
  const line = el('div', {className: 'view'}, header);
  const toc = el('aside', {className: 'toc'}, document.body), short = el('details', {className: 'toc short'}, line);
  toc.setAttribute('aria-label', 'On this page');
  const full = () => page.dataset.depth === 'full';
  let chosen = null;
  function drawToc() {
    toc.innerHTML = short.innerHTML = '';
    short.hidden = heads.length < 3;
    if (short.hidden) return;
    [[toc, 'b'], [short, 'summary']].forEach(([box, tag]) => {
      el(tag, {textContent: 'On this page'}, box);
      const list = el('ul', {}, box);
      heads.forEach(e => {
        if (!e.getClientRects().length) return;
        el('a', {href: '#' + e.id, textContent: nameOf(e)}, el('li', {className: e.tagName === 'H2' ? '' : 'sub'}, list));
      });
    });
    mark();
  }
  if (boxes.length) {
    const mode = el('div', {className: 'mode'});
    line.prepend(mode);
    mode.setAttribute('role', 'group');
    mode.setAttribute('aria-label', 'Reading mode');
    const set = on => {
      page.dataset.depth = on ? 'full' : '';
      save('depth', on ? 'full' : '');
      boxes.forEach(d => { d.open = on; });
      show();
    };
    const modes = [['Guided', 'The idea first. The details are closed.', false], ['In depth', 'All details open, without the questions.', true]]
      .map(([text, title, on]) => [button(mode, {textContent: text, title, onclick: () => set(on)}), on]);
    const show = () => { modes.forEach(([b, on]) => b.setAttribute('aria-pressed', full() === on)); drawToc(); };
    if (full()) boxes.forEach(d => { d.open = true; });
    show();
  } else drawToc();
  // a link to a box opens it, also a second time
  [toc, short].forEach(box => box.addEventListener('click', e => {
    const target = e.target.hash && $(e.target.hash.slice(1));
    if (!target) return;
    if (target.tagName === 'DETAILS') target.open = true;
    short.open = false;
    chosen = target;
    mark();
  }));
  document.addEventListener('click', e => { if (!short.contains(e.target)) short.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && short.open) { short.open = false; short.firstChild.focus(); } });
  // mark the part that the reader sees: the last one that starts above a line near the top. In the last screen
  // of the page this line moves down, so that the short parts at the end get their turn. A click decides
  // until the reader scrolls
  function mark() {
    const left = document.documentElement.scrollHeight - innerHeight - scrollY, end = Math.max(0, 1 - left / innerHeight);
    const at = 140 + (scrollY > 0 ? end * (innerHeight - 140) : 0);
    const here = chosen || heads.filter(e => e.getClientRects().length && e.getBoundingClientRect().top <= at).pop();
    toc.querySelectorAll('a').forEach(a => a.classList.toggle('here', !!here && a.hash === '#' + here.id));
  }
  let waits = false;
  addEventListener('scroll', () => {
    if (!waits) requestAnimationFrame(() => { waits = false; mark(); });
    waits = true;
  }, {passive: true});
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(type => addEventListener(type, () => { chosen = null; }, {passive: true}));

  // the end of the page: the next lesson, or the next topic, and the same topic in the other databases
  const lesson = at >= 0 && start[at + 1], next = lesson || files[files.findIndex(([file]) => file === current) + 1];
  const ends = el('div', {className: 'next'}, main);
  const card = (label, href, text) => {
    const a = el('a', {href}, ends);
    el('small', {textContent: label}, a);
    el('b', {textContent: text}, a);
  };
  if (next) card(lesson ? 'Next lesson' : at >= 0 ? 'You finished the lessons. Next topic' : 'Next topic', next[0], next[1]);
  if (entry) DATABASES.filter(d => d !== db && same(d)).slice(0, 2).forEach(d => card('Compare', `../${d.id}/${same(d)}`, `${entry[1]} in ${d.name}`));
})();
