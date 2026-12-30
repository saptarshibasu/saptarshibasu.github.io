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

(() => {
  // a database page sets <html data-db="its id">; its folder is one level down
  const id = document.documentElement.dataset.db;
  const db = DATABASES.find(d => d.id === id);
  const root = id ? '../' : '';
  const foot = el('footer', {}, document.body);
  el('span', {textContent: 'Unofficial study notes, not affiliated with or endorsed by any project or vendor shown. No warranty. '}, foot);
  el('a', {href: root + 'disclaimer.html', textContent: 'Disclaimer and licences'}, foot);
  if (!db) return;
  const current = location.pathname.split('/').pop() || 'index.html';
  const bar = el('div', {className: 'sitebar'});
  document.body.prepend(bar);
  el('a', {href: '../index.html', textContent: 'All databases'}, bar);
  const pickLabel = el('label', {textContent: 'Database '}, bar);
  const pick = el('select', {}, pickLabel);
  DATABASES.forEach(d => el('option', {value: d.id, textContent: d.name, selected: d === db}, pick));
  // stay on the same topic if the other database has it
  pick.onchange = () => {
    const other = DATABASES.find(d => d.id === pick.value);
    const page = other.pages.some(([file]) => file === current) ? current : 'index.html';
    location.href = `../${other.id}/${page}`;
  };

  const tabs = $('tabs');
  db.pages.forEach(([file, title]) => {
    const a = el('a', {href: file, textContent: title, className: file === current ? 'on' : ''}, tabs);
    if (file === current) a.setAttribute('aria-current', 'page');
  });
  // on narrow screens the bar scrolls sideways: keep the current page in view
  const on = tabs.querySelector('.on');
  if (on) tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;

  const about = el('p', {textContent: `${db.name} pages were written against version ${db.version}. `}, foot);
  el('a', {href: db.source, textContent: 'Source at that version'}, about);
  about.append(' · ');
  el('a', {href: 'NOTICE.txt', textContent: `${db.name} licence notice`}, about);
})();
