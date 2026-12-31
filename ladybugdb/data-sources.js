/* a CSV file in pieces of 12 characters. In each step: the rows that the text is about */
const csvText = 'ada,36\nbob,41\ncleo,29\ndan,50\neve,33\n', size = 12;
const about = [[], [1], [0, 1], [2, 3], [4]];
// the row of each character
const rowOf = [...csvText].map((c, at) => csvText.slice(0, at).split('\n').length - 1);
const fig = steps($('figure'), {
  names: ['Next: the end of piece 1', 'Show me', 'Next: piece 2', 'Next: piece 3'],
  guess: {
    at: 1,
    answers: [
      ['The thread of piece 1', '<b>✓ Yes.</b> The row starts in piece 1, so it belongs to the thread of piece 1.'],
      ['The thread of piece 2', '<b>No.</b> It sees only the end of the row. The row starts in piece 1.'],
      ['Each thread reads its part', '<b>No.</b> Then no thread has the whole row. The row starts in piece 1, so that thread reads all of it.']
    ],
    shown: 'The thread of piece 1. The row starts in piece 1.'
  },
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

ask($('check1'), [
  ['The scan stops with an error', 'A thread cannot distinguish this line break from the end of a row. The error recommends <code>PARALLEL=FALSE</code>.', true],
  ['The engine removes the line break', 'The engine does not change your text. The scan stops with an error.'],
  ['The scan is always correct', 'The rule uses line breaks. A thread cannot distinguish this one from the end of a row.']
]);
ask($('check2'), [
  ['CSV', 'The columns of a CSV file are mixed in the text. The engine reads all of them, and converts only two.'],
  ['Parquet', 'The engine reads only the columns that the query uses.', true],
  ['Both', 'The engine must read the whole text of a CSV file. It only omits the conversion.']
]);
