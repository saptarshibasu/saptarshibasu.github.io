/* For pages with class="lesson" on <html>. Load it after site.js.
   ask: one question with a reason for each answer. steps: a figure with Back and Next.
   The rest builds the menus and the link to the next lesson, and opens the details. */

// One question. answers: [text, reason, is it right?]. done runs after a choice, for a figure that continues.
function ask(box, answers, done) {
  const list = el('div', {className: 'answers'}, box);
  const reply = done ? null : el('p', {className: 'reply'}, box);
  if (reply) reply.setAttribute('aria-live', 'polite');
  answers.forEach(([text, reason, right]) => {
    const b = el('button', {textContent: text}, list);
    b.onclick = () => {
      if (done) return done(reason);
      [...list.children].forEach(c => { c.className = ''; c.removeAttribute('aria-pressed'); });
      b.className = right ? 'right' : 'wrong';
      b.setAttribute('aria-pressed', 'true');
      reply.innerHTML = (right ? '<b>✓ Yes.</b> ' : '<b>✗ No.</b> ') + reason;
    };
  });
}

// names: the label of the Next button in each step. guess: {at: step, answers, shown: reason for "Show me"}.
function steps(box, {names, guess, draw}) {
  const list = box.querySelector('.steps');
  const texts = [...list.children].map(li => li.innerHTML);
  const say = el('p', {className: 'say'});
  say.setAttribute('aria-live', 'polite');
  const picture = el('div', {className: 'picture'});
  const bar = el('div', {className: 'bar'});
  const back = el('button', {textContent: 'Back'}, bar);
  const next = el('button', {className: 'main'}, bar);
  const again = el('button', {className: 'again', textContent: 'Start again'}, bar);
  const count = el('span', {}, bar);
  const below = el('div', {className: 'below'});
  box.classList.add('stepped');
  below.setAttribute('aria-live', 'polite');
  // the buttons stay in place when the picture above them changes: a page sets the height of .picture
  box.prepend(say, picture, bar, below);
  // the same steps stay available as text
  const all = el('details', {}, box);
  el('summary', {textContent: 'All steps as text'}, all);
  all.append(list);

  let at = -1;
  const last = texts.length - 1;
  function show(i, reason) {
    // a button that is about to be disabled must not lose the keyboard focus
    const focused = document.activeElement, first = at < 0, asks = guess && i === guess.at;
    at = i;
    say.innerHTML = texts[i];
    count.innerHTML = `<i>Step</i> ${i + 1} of ${texts.length}`;
    back.disabled = again.disabled = i === 0;
    next.disabled = i === last;
    next.textContent = i === last ? 'Done' : names[i];
    // the answers are the main thing to press while the figure asks
    next.className = asks ? '' : 'main';
    bar.classList.toggle('end', i === last);
    box.classList.toggle('asks', !!asks);
    below.innerHTML = '';
    if (asks) {
      el('p', {className: 'label', innerHTML: '<b>What do you think?</b> Choose an answer.'}, below);
      ask(below, guess.answers, why => { show(i + 1, why); back.focus({preventScroll: true}); });
    }
    else if (reason) el('p', {className: 'reply', innerHTML: reason}, below);
    draw(i);
    if (focused && focused.disabled) (i === 0 ? next : back).focus({preventScroll: true});
    // on a small screen the new text can be above the visible part
    if (!first && say.getBoundingClientRect().top < 0) box.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  }
  next.onclick = () => show(at + 1, guess && at === guess.at ? guess.shown : '');
  back.onclick = () => show(at - 1);
  again.onclick = () => show(0);
  return {picture, show};
}

// menus: the lessons in order, then every topic. After the last lesson the topics give the next page.
(() => {
  const db = DATABASES.find(d => d.id === document.documentElement.dataset.db);
  const current = location.pathname.split('/').pop() || 'index.html';
  const start = db.start || [], at = start.findIndex(([file]) => file === current);
  const nav = document.querySelector('nav'), box = $('tabs');
  document.querySelector('.sitebar').append(nav);
  const menu = label => {
    const d = el('details', {className: 'menu'}, box);
    el('summary', {textContent: label}, d);
    return el('div', {}, d);
  };
  const link = (list, file, text) => {
    const a = el('a', {href: file, textContent: text}, el('li', {}, list));
    if (file === current) a.setAttribute('aria-current', 'page');
    return a;
  };
  if (start.length) {
    const list = el('ol', {}, menu(at < 0 ? 'Start here' : `Start here · ${at + 1} of ${start.length}`));
    start.forEach(([file, question]) => link(list, file, question));
  }
  const all = menu('All topics');
  const files = [];
  [...new Set(db.pages.map(page => page[2]))].forEach(group => {
    const part = el('div', {}, all);
    el('b', {textContent: group}, part);
    const list = el('ul', {}, part);
    db.pages.filter(page => page[2] === group && !page[4]).forEach(([file, title]) => {
      files.push([file, title]);
      const more = ((db.parts || {})[file] || []).filter(([f]) => f !== file);
      const item = link(list, file, title).parentElement;
      if (!more.length) return;
      const inner = el('ul', {}, item);
      more.forEach(page => { files.push(page); link(inner, ...page); });
    });
  });
  const menus = [...box.children];
  menus.forEach(m => { m.ontoggle = () => { if (m.open) menus.forEach(o => { if (o !== m) o.open = false; }); }; });
  document.addEventListener('click', e => menus.forEach(m => { if (!m.contains(e.target)) m.open = false; }));
  document.addEventListener('keydown', e => menus.forEach(m => {
    if (e.key === 'Escape' && m.open) { m.open = false; m.firstChild.focus(); }
  }));

  const next = start[at + 1] || files[files.findIndex(([file]) => file === current) + 1];
  if (!next) return;
  const p = el('p', {className: 'next'}, document.querySelector('main'));
  const done = at >= 0 && at === start.length - 1;
  el('small', {textContent: done ? 'You finished the lessons. Next topic, with all details:' : at < 0 ? 'Next' : 'Next lesson'}, p);
  el('a', {href: next[0], textContent: next[1]}, p);
})();

// the meaning of a term, below its paragraph
document.querySelectorAll('.term').forEach(b => {
  const note = el('span', {className: 'means', hidden: true, textContent: b.dataset.means});
  note.setAttribute('role', 'status');
  b.closest('p').after(note);
  b.setAttribute('aria-expanded', 'false');
  b.onclick = () => { note.hidden = !note.hidden; b.setAttribute('aria-expanded', String(!note.hidden)); };
});

// details: open all, open for print, and open the one that a link points into
{
  const boxes = [...document.querySelectorAll('main>details')], button = $('openAll');
  if (button) {
    const name = () => { button.textContent = boxes.some(d => !d.open) ? 'Open all' : 'Close all'; };
    boxes.forEach(d => d.addEventListener('toggle', name));
    button.onclick = () => {
      const open = boxes.some(d => !d.open);
      boxes.forEach(d => { d.open = open; });
    };
  }
  // on paper: every box, and the text of every step. After that, as it was
  let closed = [];
  addEventListener('beforeprint', () => {
    closed = [...document.querySelectorAll('main details:not([open])')];
    closed.forEach(d => { d.open = true; });
  });
  addEventListener('afterprint', () => closed.forEach(d => { d.open = false; }));
  const reveal = () => {
    const target = location.hash && $(location.hash.slice(1)), box = target && target.closest('details');
    if (box) { box.open = true; target.scrollIntoView(); }
  };
  addEventListener('hashchange', reveal);
  reveal();
}
