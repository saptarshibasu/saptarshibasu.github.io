/* For pages with a figure in steps. Load it after site.js. steps: a figure with Back and Next.
   The rest shows the meaning of terms, and opens the text of the steps for print. */

// names: the label of the Next button in each step.
function steps(box, {names, draw}) {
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
  box.classList.add('stepped');
  // the buttons stay in place when the picture above them changes: a page sets the height of .picture
  box.prepend(progress, say, picture, bar);
  // the same steps stay available as text
  const all = el('details', {}, box);
  el('summary', {textContent: 'All steps as text'}, all);
  all.append(list);

  let at = -1;
  const last = texts.length - 1;
  function show(i) {
    // a button that is about to be disabled must not lose the keyboard focus
    const focused = document.activeElement, first = at < 0;
    at = i;
    say.innerHTML = texts[i];
    [...progress.children].forEach((p, n) => p.classList.toggle('on', n <= i));
    count.innerHTML = `<i>Step</i> ${i + 1} of ${texts.length}`;
    back.disabled = again.disabled = i === 0;
    next.disabled = i === last;
    next.textContent = i === last ? 'Done' : names[i];
    bar.classList.toggle('end', i === last);
    draw(i);
    if (focused && focused.disabled) (i === 0 ? next : back).focus({preventScroll: true});
    // the new text can be above the visible part, or the picture behind the buttons
    if (!first && (say.getBoundingClientRect().top < 56 || picture.getBoundingClientRect().bottom > bar.getBoundingClientRect().top + 1)) box.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  }
  // the text has the height of its longest step, so that the picture below it does not move
  let width = 0;
  const fit = () => {
    if (!say.offsetWidth) return;
    const probe = say.cloneNode();
    probe.removeAttribute('aria-live');
    probe.style.cssText = `position:absolute;visibility:hidden;margin:0;width:${width = say.offsetWidth}px`;
    box.append(probe);
    say.style.minHeight = Math.max(...texts.map(text => { probe.innerHTML = text; return probe.offsetHeight; })) + 'px';
    probe.remove();
  };
  new ResizeObserver(() => { if (say.offsetWidth !== width) fit(); }).observe(say);
  document.fonts.ready.then(fit);
  fit();
  next.onclick = () => show(at + 1);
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

// on paper: also the text of every step. After that, as it was
{
  let closed = [];
  addEventListener('beforeprint', () => {
    closed = [...document.querySelectorAll('main details:not([open])')];
    closed.forEach(d => { d.open = true; });
  });
  addEventListener('afterprint', () => closed.forEach(d => { d.open = false; }));
}
