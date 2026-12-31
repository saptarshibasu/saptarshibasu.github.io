/* a CSV file in pieces of 12 characters. In each step: the rows that the text is about */
const csvText = 'ada,36\nbob,41\ncleo,29\ndan,50\neve,33\n', size = 12;
const about = [[], [1], [0, 1], [2, 3], [4]];
// the row of each character
const rowOf = [...csvText].map((c, at) => csvText.slice(0, at).split('\n').length - 1);
const fig = steps($('figure'), {
  names: ['Next: the end of piece 1', 'Show me', 'Next: piece 2', 'Next: piece 3'],
  notes: {2: 'The thread of piece 1. The row starts in piece 1.'},
  draw: i => {
    pieces.innerHTML = '';
    for (let from = 0; from < csvText.length; from += size) {
      el('p', {className: 'label', innerHTML: `<b>Piece ${from / size + 1}</b>, characters ${from + 1} to ${from + size}`}, pieces);
      const line = el('div', {className: 'cells'}, pieces);
      line.style.display = 'grid';
      line.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      [...csvText.slice(from, from + size)].forEach((c, at) => {
        const cell = el('div', {className: 'cell' + (about[i].includes(rowOf[from + at]) ? ' on' : ''), textContent: c === '\n' ? '↵' : c}, line);
        // twelve cells must fit on a phone
        cell.style.minWidth = 0;
        cell.style.paddingInline = 0;
      });
    }
  }
});
const pieces = el('div', {}, fig.picture);
el('p', {className: 'label', textContent: 'Simplified: a real piece of a CSV file has 8 KB.'}, fig.picture);
fig.show(0);

