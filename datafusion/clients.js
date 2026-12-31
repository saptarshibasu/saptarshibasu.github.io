/* one program, one session and one query. Each step runs the next line of the program */
const code = 'let ctx = SessionContext::new();\nctx.register_parquet("orders", ...).await?;\n\
let df1 = ctx.sql("SELECT city, sum(amount) ...").await?;\n\
ctx.sql("SET datafusion.execution.batch_size = 1024").await?;\n\nlet batches = df1.collect().await?;'.split('\n');
// [batch_size of the session, table, batch_size of df1, result], and the part that changed: s, t, d or r
const states = [['8192', 0, '', 0, 's'], ['8192', 1, '', 0, 't'], ['8192', 1, '8192', 0, 'd'], ['1024', 1, '?', 0, 's'],
  ['1024', 1, '8192', 0, ''], ['1024', 1, '8192', 1, 'r']];
const fig = steps($('figure'), {
  names: ['Next: add a table', 'Next: make a query', 'Next: change a setting', 'Show me', 'Next: get the result'],
  notes: {4: 'It uses 8192. The query took its copy of the session before the change.'},
  draw: i => {
    const [size, table, own, result, changed] = states[i];
    panes.innerHTML = '';
    const left = el('div', {}, panes), right = el('div', {}, panes);
    el('p', {className: 'label', innerHTML: '<b>The program</b>, up to this step'}, left);
    el('pre', {textContent: code.slice(0, i + 1).filter(Boolean).join('\n')}, left);
    const part = (name, cells) => {
      el('p', {className: 'label', innerHTML: name}, right);
      const row = el('div', {className: 'cells'}, right);
      cells.forEach(([title, small, mark]) => el('div', {className: 'cell' + mark, innerHTML: `<b>${title}</b><small>${small}</small>`}, row));
    };
    const mark = key => changed === key ? ' changed' : '';
    part('<b>The session</b>, <code>ctx</code>', [[size, 'batch_size', mark('s')], table ? ['orders', 'table', mark('t')] : ['no table', 'yet', ' free']]);
    part('<b>The query</b>, <code>df1</code>', own
      ? [[own, 'batch_size', i === 4 ? ' on' : mark('d')], ['read orders', 'plan', mark('d')]] : [['no query', 'yet', ' free']]);
    part('<b>The result</b>, <code>batches</code>', result
      ? [['Berlin', 100], ['Paris', 85], ['Rome', 40]].map(row => [...row, mark('r')]) : [['nothing', 'yet', ' free']]);
  }
});
const panes = el('div', {className: 'panes'}, fig.picture);
fig.picture.style.minHeight = '275px';
fig.show(0);

