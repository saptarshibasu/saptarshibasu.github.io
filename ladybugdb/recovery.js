/* what the log, the memory and the data file hold in each step */
const first = ['BEGIN', 'insert Eve', 'COMMIT'], second = ['BEGIN', 'insert Frank'];
const memory = [['Eve', 'on changed'], ['lost', 'free changed'], ['?', 'free'], ['Eve', 'on changed'], ['Eve', 'on']];
const fig = steps($('figure'), {
  names: ['Next: power failure', 'Next: open again', 'Show me', 'Next: clean the log'],
  guess: {
    at: 2,
    answers: [
      ['Both rows', '<b>No.</b> The log has no <code>COMMIT</code> record for Frank, so recovery does not use his records.'],
      ['Only Eve', '<b>✓ Yes.</b> The log has the <code>COMMIT</code> record of transaction 1. It has none for transaction 2.'],
      ['None of them', '<b>No.</b> The data file does not have Eve, but the log does. Recovery reads the log.']
    ],
    shown: 'Only Eve. The log has the <code>COMMIT</code> record of transaction 1. It has none for transaction 2.'
  },
  draw: i => {
    log.innerHTML = '';
    const line = (names, cls) => names.forEach(textContent => el('div', {className: 'cell' + cls, textContent}, log));
    line(first, i === 0 ? ' changed' : i === 3 ? ' on' : '');
    line(i === 0 ? ['empty', 'empty'] : i === 4 ? ['removed', 'removed'] : second, [' free', ' changed', '', '', ' free changed'][i]);
    ram.className = 'cell ' + memory[i][1];
    ram.textContent = memory[i][0];
  }
});
const part = name => {
  el('p', {className: 'label', innerHTML: `<b>${name}</b>`}, fig.picture);
  return el('div', {className: 'cells'}, fig.picture);
};
const log = part('Log file, on the disk'), ram = el('div', {}, part('Table in memory'));
el('div', {className: 'cell free', textContent: 'no Eve, no Frank'}, part('Data file, on the disk'));
el('p', {className: 'label', textContent: 'Simplified: the start of the log file is not in the picture.'}, fig.picture);
fig.show(0);

ask($('check1'), [
  ['Yes', 'The answer comes only after the records are on the disk. Recovery applies them from the log.'],
  ['No', 'The records are in the log on the disk, and recovery applies them.', true]
]);
ask($('check2'), [
  ['It uses the old data file', 'Some old pages have new contents already. Recovery must complete the copy.'],
  ['It copies the pages again', 'The new pages are still in a separate file. Recovery can copy a page two times without damage.', true],
  ['It refuses to open', 'This crash is a normal case. The new pages are still in a separate file.']
]);

/* commit crash */
const commitCrash = [
  ['While the transaction still runs', 'The shared log has no record of it. After the restart, the database has none of its changes.'],
  ['During the write of its records', 'There is no complete COMMIT record, so recovery removes the records that are there.'],
  ['After the write, before the sync ends', 'It is not known if the records reached the disk, because the sync did not end. The program has no answer yet that the commit succeeded. Recovery applies all of the commit or none of it.'],
  ['After the sync', 'The commit is safe. Recovery applies it from the log, also if no page of the data file has changed yet.']
];
choices($('commitCrash'), commitCrash.map(c => c[0]), i => { $('commitText').textContent = commitCrash[i][1]; });

/* checkpoint crash */
const ckpt = ['Save the shadow files to disk', 'Save the CHECKPOINT record (commit point)', 'Copy shadow pages into the data files', 'Delete the old log', 'Delete the shadow files'];
choices($('ckpt'), ckpt.map((step, i) => `Crash during step ${i + 1}: ${step}`), i => {
  $('ckptText').textContent = i === 0 ? 'There is no CHECKPOINT record yet, so recovery removes the shadow files and applies the log.'
    : i === 1 ? 'The result depends on the record. If the record did not reach the disk, recovery removes the shadow files and applies the log. If it did, recovery copies the shadow pages into the data files.'
    : 'The checkpoint is committed, so recovery completes it. Recovery can do a step two times without damage.';
});
