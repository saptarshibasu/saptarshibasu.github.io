/* the tasks of one plan with 4 partitions: name, number of tasks, and the operators that they run */
const groups = [
  ['caller', 1, 'SortPreservingMergeExec'],
  ['merge', 4, 'ProjectionExec\n  SortExec\n    AggregateExec: mode=FinalPartitioned'],
  ['hash', 4, 'RepartitionExec: Hash([city], 4)\n  AggregateExec: mode=Partial\n    FilterExec'],
  ['read', 1, 'RepartitionExec: RoundRobinBatch(4)\n  DataSourceExec']
];
const tasks = groups.flatMap(([name, n]) => Array.from({length: n}, (_, i) => n > 1 ? `${name} ${i + 1}` : name));
// one possible moment: the tasks on the threads before and after the pause of the first one
const before = ['hash 1', 'hash 2', 'merge 1', 'read'], after = ['hash 3', ...before.slice(1)];
const fig = steps($('figure'), {
  names: ['Next: the first 4 tasks', 'Next: 4 more tasks', 'Next: the last task', 'Next: the threads', 'Show me', 'Next: a pause'],
  guess: {
    at: 4,
    answers: [
      ['Tokio makes six more threads', '<b>No.</b> The number of worker threads stays the same. The tasks share them.'],
      ['They wait until another task pauses', '<b>✓ Yes.</b> A thread is free for another task only when its task pauses or ends.'],
      ['Tokio interrupts the other tasks to give them a turn', '<b>No.</b> Tokio cannot interrupt a task. A task must pause itself.']
    ],
    shown: 'They wait until another task pauses. A thread is free for another task only when its task pauses or ends.'
  },
  draw: i => {
    panes.innerHTML = '';
    const right = el('div', {}, panes), left = el('div', {}, panes);
    const row = (title, names, mark, small) => {
      el('p', {className: 'label', innerHTML: title}, right);
      const cells = el('div', {className: 'cells'}, right);
      names.forEach((name, n) => el('div', {className: 'cell' + mark(name, n), innerHTML: `<b>${name}</b>` + (small ? `<small>${small(n)}</small>` : '')}, cells));
    };
    el('p', {className: 'label', innerHTML: '<b>The plan</b>, in four parts'}, left);
    groups.forEach(([, , lines], g) => el('code', {innerHTML: lines.replaceAll('  ', '&emsp;').replaceAll('\n', '<br>')}, el('div', {className: 'box' + (g === i ? ' hi' : '')}, left)));
    if (i < 5) {
      const started = groups.slice(0, i + 1);
      el('p', {className: 'label', innerHTML: `<b>Tasks:</b> ${started.reduce((sum, g) => sum + g[1], 0)}`}, right);
      started.forEach(([name], g) => {
        const cells = el('div', {className: 'cells'}, right);
        tasks.filter(t => t.startsWith(name)).forEach(t => el('div', {className: 'cell' + (g === i ? ' changed' : ''), innerHTML: `<b>${t}</b>`}, cells));
      });
      if (i === 4) row('<b>Threads:</b> 4', ['?', '?', '?', '?'], () => ' free', n => `thread ${n + 1}`);
      return;
    }
    const running = i === 5 ? before : after;
    row('<b>Threads:</b> 4, each with one task', running, (name, n) => i === 6 && !n ? ' on changed' : ' on', n => `thread ${n + 1}`);
    row('<b>Tasks that wait:</b> 6', tasks.filter(t => !running.includes(t)), name => name === 'hash 1' ? ' changed' : '');
    el('p', {className: 'label', textContent: 'Simplified: one possible moment. A task without input also waits.'}, right);
  }
});
const panes = el('div', {className: 'panes'}, fig.picture);
fig.picture.style.minHeight = '330px';
fig.show(0);

ask($('check1'), [
  ['Immediately', 'Tokio cannot interrupt a task. The task stops at its next pause.'],
  ['At its next pause', 'Tokio cannot interrupt a task, so the task must first pause.', true],
  ['When it has read all rows', 'This is not necessary. The task stops at its next pause.']
]);
ask($('check2'), [
  ['16', 'The setting changes the number of partitions, and so the number of tasks. The application owns the threads.'],
  ['4', 'The setting changes the number of partitions, not of threads. The query has more tasks, and they share the same threads.', true]
]);
