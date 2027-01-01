/* For pages with a figure in steps. Load it after site.js. steps: a figure with Back and Next.
   rulePlans: a plan before and after a rule, with each change marked and explained.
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
    if (first) fit();
  }
  // the text and the picture have the height of their tallest step, so that nothing moves after a click.
  // For the same reason, a click never scrolls the page
  let width = 0;
  const fit = () => {
    if (!say.offsetWidth) return;
    const probe = say.cloneNode();
    probe.removeAttribute('aria-live');
    probe.style.cssText = `position:absolute;visibility:hidden;margin:0;width:${width = say.offsetWidth}px`;
    box.append(probe);
    say.style.minHeight = Math.max(...texts.map(text => { probe.innerHTML = text; return probe.offsetHeight; })) + 'px';
    probe.remove();
    if (at < 0) return;
    picture.style.minHeight = '';
    const tallest = Math.max(...texts.map((_, i) => { draw(i); return parseFloat(getComputedStyle(picture).height); }));
    picture.style.minHeight = Math.ceil(tallest) + 'px';
    draw(at);
  };
  new ResizeObserver(() => { if (say.offsetWidth !== width) fit(); }).observe(say);
  document.fonts.ready.then(fit);
  fit();
  next.onclick = () => show(at + 1);
  back.onclick = () => show(at - 1);
  again.onclick = () => show(0);
  return {picture, show};
}

/* A plan before and after a rule. Each change has a number and a color: in both plans, and in the list of reasons.
   plans: the plans in their order, one line for each operator. A change is
   {kind, from, to, was, now, text}: kind is new, changed, moved, removed, or problem for a part that a later rule
   changes. from and to are the numbers of its lines before and after, was and now the parts of these lines.
   {kind: 'earlier', step, text} has no lines: it repeats what an earlier step did.
   fresh: this step writes all lines again, so the marks of the earlier steps end.
   The result has draw(box, i, names, first): step i, compared with the plan before it or with plan number first.
   A line that an earlier step changed shows the number of this step. */
function rulePlans(plans) {
  const trim = s => s.trim();
  const lines = plans.map(p => p.plan.split('\n'));
  // for each line of each plan: the steps that changed it
  const done = lines.map(list => list.map(() => []));
  plans.forEach((p, i) => {
    if (!i || p.fresh) return;
    const used = new Set(), mates = new Map();
    (p.changes || []).forEach(c => {
      (c.from || []).forEach((k, n) => { used.add(k); if (c.to && c.to[n] !== undefined) mates.set(c.to[n], k); });
    });
    lines[i].forEach((line, k) => {
      let old = mates.get(k);
      const now = (p.changes || []).some(c => (c.to || []).includes(k));
      if (old === undefined && !now) {
        old = lines[i - 1].findIndex((x, n) => !used.has(n) && trim(x) === trim(line));
        used.add(old);
      }
      done[i][k] = [...(done[i - 1][old] || []), ...(now ? [i + 1] : [])];
    });
  });
  function plan(box, at, name, marks, part, step) {
    const pane = el('div', {}, box);
    el('p', {className: 'label', innerHTML: name}, pane);
    const list = el('div', {className: 'plan'}, pane);
    lines[at].forEach((line, k) => {
      const mine = marks.filter(([, where]) => (where || []).includes(k));
      const before = done[at][k].filter(n => n < step);
      const row = el('div', {}, list);
      if (mine.length || before.length) row.className = mine.length ? mine[0][2].kind : 'earlier';
      row.style.setProperty('--depth', line.search(/\S/) / 2);
      row.style.setProperty('--marks', mine.length);
      mine.forEach(([n]) => el('i', {textContent: n}, row));
      // the exact parts that change
      let rest = trim(line);
      const text = el('span', {}, row);
      const parts = mine.flatMap(([, , c]) => [].concat(c[part] || [])).filter(x => rest.includes(x))
        .sort((a, b) => rest.indexOf(a) - rest.indexOf(b));
      parts.forEach(x => {
        const start = rest.indexOf(x);
        if (start < 0) return;
        text.append(rest.slice(0, start));
        el('mark', {textContent: x}, text);
        rest = rest.slice(start + x.length);
      });
      text.append(rest);
      if (before.length) el('small', {textContent: `\u2713 step ${before.join(', ')}`}, row);
    });
    return list.querySelector('small');
  }
  return {draw(box, i, names = ['<b>Before</b>', '<b>After</b>'], first = i - 1) {
    box.innerHTML = '';
    const changes = plans[i].changes || [];
    const marks = where => changes.map((c, n) => [n + 1, c[where], c]);
    const panes = el('div', {className: 'panes'}, box);
    let tagged = i && plan(panes, first, names[0], first === i - 1 ? marks('from') : [], 'was', i + 1);
    tagged = plan(panes, i, names[1], marks('to'), 'now', i + (first === i - 1 ? 1 : 2)) || tagged;
    if (tagged) el('p', {className: 'label', textContent: '\u2713 An earlier step changed this line.'}, box);
    const why = el('ol', {className: 'why'}, box);
    changes.forEach((c, n) => {
      const item = el('li', {}, why);
      el('b', {className: c.kind, textContent: c.step ? `step ${c.step}` : `${n + 1} ${c.kind}`}, item);
      el('span', {innerHTML: c.text}, item);
    });
  }};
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
