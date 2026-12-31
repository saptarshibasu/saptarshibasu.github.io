/* one graph, one question, one answer */
let step = 0, who = 0;
const names = list => list.map(i => people[i][0]);
const followed = p => names(follows.filter(e => e[0] === p).map(e => e[1]));
const fig = steps($('figure'), {
  names: ['Next: ask a question', 'Show me'],
  guess: {
    at: 1,
    answers: [
      ['Alice', '<b>✓ Yes.</b> One arrow starts at Dan, and it goes to Alice.'],
      ['Alice and Carol', '<b>No.</b> These two follow Dan. The arrow in the query starts at Dan, so the direction is the opposite.'],
      ['Dan', '<b>No.</b> Dan is <code>a</code>, the start of the arrow. The query returns the name of <code>b</code>, the end of the arrow.']
    ],
    shown: 'One arrow starts at Dan, and it goes to Alice.'
  },
  draw: i => { step = i; who = i ? 3 : 0; draw(); }
});
fig.picture.className = 'picture withGraph';
const drawGraph = personGraph(fig.picture, p => { who = p; draw(); });
const side = el('div', {className: 'side'}, fig.picture);
side.setAttribute('aria-live', 'polite');
function draw() {
  const name = people[who][0], list = followed(who);
  drawGraph(who);
  side.innerHTML = '';
  if (!step) {
    const last = list.length > 1 ? ' and ' + list[list.length - 1] : '';
    el('p', {innerHTML: `<b>${name}</b> follows ${(last ? list.slice(0, -1) : list).join(', ')}${last}.`}, side);
    return;
  }
  // the guess is about one person
  const asked = step === 1 ? people[3][0] : name;
  el('pre', {textContent: `MATCH (a:Person)-[:Follows]->(b:Person)\nWHERE a.name = '${asked}'\nRETURN b.name;`}, side);
  el('p', {className: 'label', textContent: 'Result: b.name'}, side);
  const cells = el('div', {className: 'cells'}, side);
  (step === 1 ? ['?'] : list).forEach(text => el('div', {className: 'cell' + (step === 1 ? ' free' : ' on'), textContent: text}, cells));
}
fig.show(0);

ask($('check1'), [
  ['A database server', 'LadybugDB has no server. It is a library, so it runs as a part of your program.'],
  ['Nothing', 'LadybugDB is a library. It runs as a part of your program.', true]
]);
ask($('check2'), [
  ['(bob)-[:Follows]->(carol)', 'The arrow starts at the person who follows.', true],
  ['(bob)<-[:Follows]-(carol)', 'This arrow starts at Carol, so it means that Carol follows Bob.']
]);
