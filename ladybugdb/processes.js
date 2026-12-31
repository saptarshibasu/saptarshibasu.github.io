/* what each thread does while one query runs. Simplified: a real query often has several tasks */
const phases = [
  // your thread, the queue, all workers
  ['runs your program', '', 'asleep'],
  ['makes the plan', '', 'asleep'],
  ['?', 'waits', 'asleep'],
  ['asleep', 'four workers share it', 'works'],
  ['has the result', '', 'asleep']
];
const fig = steps($('figure'), {
  names: ['Next: a query', 'Next: a task', 'Show me', 'Next: the end'],
  notes: {3: 'It sleeps until the task ends. <code>query</code> returns only when the result is complete.'},
  draw: i => {
    const [own, task, work] = phases[i], before = phases[i - 1] || phases[0];
    const cell = (box, name, state, old) => el('div', {
      className: 'cell' + (state ? '' : ' free') + (/^(works|makes)/.test(state) ? ' on' : '') + (state !== old ? ' changed' : ''),
      innerHTML: `<b>${name}</b><small>${state || 'empty'}</small>`
    }, box);
    [mine, queue, workers].forEach(box => { box.innerHTML = ''; });
    cell(mine, 'your thread', own, before[0]);
    cell(queue, task ? 'read a table' : 'no task', task, before[1]);
    for (let w = 1; w < 5; w++) cell(workers, 'worker ' + w, work, before[2]);
  }
});
const part = (name, cls = '') => {
  el('p', {className: 'label', innerHTML: `<b>${name}</b>`}, fig.picture);
  return el('div', {className: 'cells ' + cls}, fig.picture);
};
const mine = part('The thread that calls query'), queue = part('Task queue'), workers = part('Worker threads', 'fourths');
el('p', {className: 'label', textContent: 'Marked: the thread works on the query. Simplified: a query often has several tasks.'}, fig.picture);
fig.picture.style.minHeight = '300px';
fig.show(0);


/* who runs a task */
const who = [
  ['A large scan, up to 8 threads', 'Workers join the task until 8 work on it or no worker is free. The thread that called query sleeps.'],
  ['A task for only one thread', 'The thread that called query runs the task itself, so it does not have to wake a worker. This needs a free position in the pool. It does not apply if there is a timeout, because the caller must then measure the time.'],
  ['A task that another task started', 'The worker that started the task also works on it. Without this rule, all workers could wait for tasks that no worker is free to run.'],
  ['A task that fails', 'The task stores the error, and its other threads stop. The thread that called query receives the error.']
];
choices($('who'), who.map(w => w[0]), i => { $('whoText').textContent = who[i][1]; });
