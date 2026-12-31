/* uses data.js. Two inserts into a folder. Each step: number of files, the file that is new, do we read all files? */
const files = [['file 1', 'orders 1 to 8'], ['file 2', 'order 9'], ['file 3', 'order 10']];
const moments = [
  [1, -1, 'the table has 8 orders'],
  [1, -1, 'the table has 8 orders'],
  [2, 1, 'the table has 9 orders'],
  [3, 2, 'the table has 10 orders'],
  [3, -1, 'the query reads 10 orders']
];
const statements = [null, 'INSERT INTO orders VALUES (9, \'Berlin\', 60);', 'INSERT INTO orders VALUES (9, \'Berlin\', 60);',
  'INSERT INTO orders VALUES (10, \'Rome\', 45);', 'SELECT * FROM orders;'];
const fig = steps($('figure'), {
  names: ['Next: an insert', 'Show me', 'Next: order 10', 'Next: a query'],
  notes: {2: 'In a new file. The engine never changes a file that is there.'},
  draw: i => {
    const [count, added, text] = moments[i];
    picture.innerHTML = '';
    el('p', {className: 'label', innerHTML: '<b>Statement:</b> ' + (statements[i] ? `<code>${statements[i]}</code>` : 'none')}, picture);
    el('p', {className: 'label', innerHTML: `<b>Folder:</b> ${text}`}, picture);
    const row = el('div', {className: 'cells'}, picture);
    files.slice(0, count).forEach(([name, rows], n) => el('div', {innerHTML: `<b>${name}</b><small>${rows}</small>`,
      className: 'cell' + (n === added ? ' changed' : '') + (i === 4 ? ' on' : '')}, row));
    el('p', {className: 'label', textContent: 'Simplified: a real file name has random characters.'}, picture);
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '140px';
fig.show(0);


/* files made by COPY and INSERT */
const copies = [
  ["COPY orders TO 'out/one.csv'", 'out/one.csv',
    'A path with a file extension gives one file.'],
  ["COPY orders TO 'out/dir/' STORED AS CSV", 'out/dir/D9Gqg9zBLtJGL7IJ_0.csv',
    'A path that ends in / is a folder. The name of the file is 16 random characters and a number. A large result also makes files with _1, _2 and so on.'],
  ["COPY orders TO 'out/part/' STORED AS PARQUET PARTITIONED BY (city)",
    'out/part/city=Berlin/8RzWwFIXhrtvVAoQ.parquet\nout/part/city=Paris/8RzWwFIXhrtvVAoQ.parquet\nout/part/city=Rome/8RzWwFIXhrtvVAoQ.parquet',
    'There is one file for each city, in a folder with the name of the city. The files do not contain the column city, because the folder name holds it.'],
  ["INSERT INTO p VALUES (10, 60, 'Oslo')", 'out/part/city=Berlin/8RzWwFIXhrtvVAoQ.parquet\nout/part/city=Oslo/1ezP9QlaHhijG1dV.parquet    <- new\nout/part/city=Paris/8RzWwFIXhrtvVAoQ.parquet\nout/part/city=Rome/8RzWwFIXhrtvVAoQ.parquet',
    'p is a table on that folder. The insert adds one file and does not change the other files.']
];
choices($('copies'), copies.map(c => c[0]), i => {
  $('copyFiles').textContent = copies[i][1];
  $('copyText').textContent = copies[i][2];
});

/* DELETE builds new batches */
grid($('before'), columns, orders, {dim: i => orders[i][1] === 'Rome'});
grid($('after'), columns, orders.filter(r => r[1] !== 'Rome'), {hi: () => true});
