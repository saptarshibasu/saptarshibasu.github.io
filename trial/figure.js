/* The frame that every figure shares: steps with Back and Next, a guess, and questions with reasons.
   A page gives the steps as an <ol class="steps"> and draws its own picture for each step. */
const $ = id => document.getElementById(id);
const el = (tag, props = {}, parent) => {
  const e = Object.assign(document.createElement(tag), props);
  if (parent) parent.appendChild(e);
  return e;
};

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
      reply.innerHTML = (right ? '<b>✓ Yes.</b> ' : '<b>✗ Not quite.</b> ') + reason;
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
  const again = el('button', {textContent: 'Start again'}, bar);
  const count = el('span', {}, bar);
  const below = el('div', {className: 'below'});
  below.setAttribute('aria-live', 'polite');
  box.prepend(say, picture, bar, below);
  // the same steps stay available as text
  const all = el('details', {}, box);
  el('summary', {textContent: 'All steps as text'}, all);
  all.append(list);

  let at = 0;
  const last = texts.length - 1;
  function show(i, reason) {
    // a button that is about to be disabled must not lose the keyboard focus
    const focused = document.activeElement;
    at = i;
    say.innerHTML = texts[i];
    count.textContent = `Step ${i + 1} of ${texts.length}`;
    back.disabled = again.disabled = i === 0;
    next.disabled = i === last;
    next.textContent = i === last ? 'Done' : names[i];
    below.innerHTML = '';
    if (guess && i === guess.at) ask(below, guess.answers, why => { show(i + 1, why); back.focus(); });
    else if (reason) el('p', {className: 'reply', innerHTML: reason}, below);
    draw(i);
    if (focused && focused.disabled) (i === 0 ? next : back).focus();
  }
  next.onclick = () => show(at + 1, guess && at === guess.at ? guess.shown : '');
  back.onclick = () => show(at - 1);
  again.onclick = () => show(0);
  return {picture, start: () => show(0)};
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
const boxes = [...document.querySelectorAll('main>details')];
if ($('openAll')) $('openAll').onclick = e => {
  const open = boxes.some(d => !d.open);
  boxes.forEach(d => { d.open = open; });
  e.currentTarget.textContent = open ? 'Close all' : 'Open all';
};
addEventListener('beforeprint', () => boxes.forEach(d => { d.open = true; }));
const reveal = () => {
  const target = location.hash && $(location.hash.slice(1)), box = target && target.closest('details');
  if (box) { box.open = true; target.scrollIntoView(); }
};
addEventListener('hashchange', reveal);
reveal();
