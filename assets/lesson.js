/* For pages with a figure in steps, questions or closed details. Load it after site.js.
   ask: one question with a reason for each answer. steps: a figure with Back and Next.
   The rest shows the meaning of terms, and opens the details. */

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
  const progress = el('div', {className: 'progress'});
  progress.setAttribute('aria-hidden', 'true');
  texts.forEach(() => el('i', {}, progress));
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
  box.prepend(progress, say, picture, bar, below);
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
    [...progress.children].forEach((p, n) => p.classList.toggle('on', n <= i));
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
    // the new text can be above the visible part, or the picture behind the buttons
    if (!first && (say.getBoundingClientRect().top < 56 || picture.getBoundingClientRect().bottom > bar.getBoundingClientRect().top + 1)) box.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  }
  next.onclick = () => show(at + 1, guess && at === guess.at ? guess.shown : '');
  back.onclick = () => show(at - 1);
  again.onclick = () => show(0);
  return {picture, show};
}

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
