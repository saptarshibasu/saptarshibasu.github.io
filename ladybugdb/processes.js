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
  guess: {
    at: 2,
    answers: [
      ['It works on the task too', '<b>No.</b> The workers do this task. Your thread runs a task itself in other cases, for example if only one thread can do the task.'],
      ['It sleeps until the task ends', '<b>✓ Yes.</b> The workers do this task, and your thread waits for them.'],
      ['It returns to your program, and the result comes later', '<b>No.</b> <code>query</code> returns only when the result is complete. Your thread sleeps until then.']
    ],
    shown: 'It sleeps until the task ends. <code>query</code> returns only when the result is complete.'
  },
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
el('p', {className: 'label', textContent: 'Amber: the thread works on the query. Simplified: a query often has several tasks.'}, fig.picture);
fig.picture.style.minHeight = '300px';
fig.show(0);

ask($('check1'), [
  ['A background thread runs a checkpoint later', 'There is no background thread for this work. The commit runs the checkpoint.'],
  ['The commit runs a checkpoint, and its caller waits', 'The setting <code>auto_checkpoint</code> is on by default. This commit takes longer than the others.', true],
  ['Nothing, until the program runs CHECKPOINT', 'This is one way to start a checkpoint. A commit with a large log starts one too.']
]);
ask($('check2'), [
  ['The database refuses the second open', 'The first program holds a lock on the file. For several writers, use one process with many connections.', true],
  ['Both programs can write', 'A database that opens a file for writes locks it, so there is only one writer.'],
  ['The second program waits', 'The open does not wait for the lock. It fails, and the program gets an error.']
]);

/* who runs a task */
const who = [
  ['A large scan, up to 8 threads', 'Workers join the task until 8 work on it or no worker is free. The thread that called query sleeps.'],
  ['A task for only one thread', 'The thread that called query runs the task itself, so it does not have to wake a worker. This needs a free position in the pool. It does not apply if there is a timeout, because the caller must then measure the time.'],
  ['A task that another task started', 'The worker that started the task also works on it. Without this rule, all workers could wait for tasks that no worker is free to run.'],
  ['A task that fails', 'The task stores the error, and its other threads stop. The thread that called query receives the error.']
];
choices($('who'), who.map(w => w[0]), i => { $('whoText').textContent = who[i][1]; });
