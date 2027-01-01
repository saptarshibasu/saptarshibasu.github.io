/* a program reads two of four batches, and then drops the stream. Each row: the line that runs, state of each batch */
const moments = [
  ['let mut stream = df.execute_stream()', ['not made', 'not made', 'not made', 'not made']],
  ['stream.next()', ['returned', 'not made', 'not made', 'not made']],
  ['show(batch)', ['in use', 'not made', 'not made', 'not made']],
  ['stream.next()', ['done', 'returned', 'not made', 'not made']],
  ['drop(stream)', ['done', 'done', 'never made', 'never made']]
];
const fig = steps($('figure'), {
  names: ['Next: ask for a batch', 'Next: use the batch', 'Next: ask again', 'Next: stop'],
  draw: i => {
    const [line, states] = moments[i], old = (moments[i - 1] || moments[0])[1];
    call.textContent = line;
    batches.innerHTML = '';
    states.forEach((state, b) => el('div', {
      className: 'cell' + (state === 'returned' || state === 'in use' ? ' on' : state.endsWith(' made') ? ' free' : '') + (state !== old[b] ? ' changed' : ''),
      innerHTML: `<b>batch ${b + 1}</b><small>${state}</small>`
    }, batches));
  }
});
el('p', {className: 'label', innerHTML: '<b>Your program</b> runs this line'}, fig.picture);
const call = el('pre', {}, fig.picture);
el('p', {className: 'label', innerHTML: '<b>The result</b> of the query'}, fig.picture);
const batches = el('div', {className: 'cells fourths'}, fig.picture);
fig.show(0);
