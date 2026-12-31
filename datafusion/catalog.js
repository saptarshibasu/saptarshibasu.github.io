/* one name on its way to a table. Each step: the parts of the name, how many of them just changed, and the found items */
const kinds = ['catalog', 'schema', 'table'];
const moments = [
  [['', '', 'Orders'], [], ['name']],
  [['', '', 'Orders'], [], ['name']],
  [['', '', 'orders'], [2], ['name']],
  [['datafusion', 'public', 'orders'], [0, 1], []],
  [['datafusion', 'public', 'orders'], [], ['datafusion', 'public']],
  [['datafusion', 'public', 'orders'], [], ['orders']]
];
// name, kind, how deep it is in the catalog
const items = [['datafusion', 'catalog', 0], ['public', 'schema', 1], ['orders', 'table', 2], ['big_orders', 'view', 2]];
const fig = steps($('figure'), {
  names: ['Next: the letters', 'Show me', 'Next: complete it', 'Next: search', 'Next: the table'],
  guess: {
    at: 1,
    answers: [
      ['No, the letters are different', '<b>No.</b> The engine first changes <code>Orders</code> to <code>orders</code>, because the name has no double quotes.'],
      ['Yes, it changes the name to lower case', '<b>✓ Yes.</b> It does this because the name has no double quotes.'],
      ['Yes, capital letters never matter', '<b>No.</b> The engine finds the table, but for a different reason. It changes the name to lower case first. In double quotes, capital letters matter.']
    ],
    shown: 'Yes. The engine changes <code>Orders</code> to <code>orders</code>, because the name has no double quotes.'
  },
  draw: i => {
    const [name, changed, found] = moments[i];
    picture.innerHTML = '';
    el('p', {className: 'label', innerHTML: '<b>Name:</b> three parts'}, picture);
    const row = el('div', {className: 'cells'}, picture);
    name.forEach((text, n) => el('div', {innerHTML: `<b>${text || '?'}</b><small>${kinds[n]}</small>`,
      className: 'cell' + (!text ? ' free' : n === 2 && found[0] === 'name' ? ' on' : '') + (changed.includes(n) ? ' changed' : '')}, row));
    el('p', {className: 'label', innerHTML: '<b>Catalog:</b> all tables that the engine knows'}, picture);
    let at = [picture];
    items.forEach(([text, kind, deep]) => {
      const node = at[deep + 1] = el('div', {className: 'tree'}, at[deep]);
      el('div', {className: 'cells', innerHTML: `<div class="cell${found.includes(text) ? ' on' : ''}"><b>${text}</b><small>${kind}</small></div>`}, node)
        .style.margin = 0;
    });
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '310px';
fig.show(0);

ask($('check1'), [
  ['The query fails', 'Double quotes keep the capital O. The catalog has no table with this name.', true],
  ['The query reads orders', 'The engine changes a name to lower case only if it has no double quotes. No table has a capital O.']
]);
ask($('check2'), [
  ['The files and the table', 'The built-in catalog is only in memory, so the definition of the table is lost.'],
  ['Only the files', 'The definition was only in memory. The program must register the table again.', true],
  ['Nothing', 'The files stay on the disk. Only the definition of the table is lost.']
]);

/* name lookup */
const lookup = () => {
  // a dot or capital letters inside double quotes are kept as they are
  const parts = ($('name').value.match(/"[^"]*"|[^."\s]+/g) || []).map(p => p[0] === '"' ? p.slice(1, -1) : p.toLowerCase());
  $('nameParts').innerHTML = '';
  if (!parts.length || parts.length > 3) { $('nameText').textContent = 'Type one, two or three names with dots between them.'; return; }
  const defaults = ['datafusion', 'public'];
  const full = [...defaults.slice(0, 3 - parts.length), ...parts];
  ['catalog', 'schema', 'table'].forEach((label, i) => {
    const c = el('div', {className: 'cell' + (i >= 3 - parts.length ? ' hi' : ''), textContent: full[i]}, $('nameParts'));
    el('small', {textContent: label + (i >= 3 - parts.length ? '' : ', default')}, c);
  });
  $('nameText').textContent = 'The highlight shows the parts that you typed. Names without double quotes become lower case, so Orders finds orders. Only "Orders" finds a table with a capital O.';
};
$('name').oninput = lookup;
lookup();

/* one 16-byte string view */
function drawView() {
  const bytes = [...new TextEncoder().encode($('str').value)], n = bytes.length;
  const box = $('strCells');
  box.innerHTML = '';
  const cell = (text, label, hi) => el('small', {textContent: label}, el('div', {className: 'cell' + (hi ? ' hi' : ''), textContent: text}, box));
  const show = b => new TextDecoder().decode(new Uint8Array(b)) || ' ';
  cell(n, 'length, 4 bytes');
  if (n <= 12) {
    cell(show(bytes), `text, ${n} bytes`, true);
    if (n < 12) cell(0, `zeros, ${12 - n} bytes`);
    $('strText').textContent = 'Up to 12 bytes: the whole string is inside the view.';
  } else {
    cell(show(bytes.slice(0, 4)), 'first 4 bytes', true);
    cell(0, 'buffer number, 4 bytes');
    cell(0, 'offset, 4 bytes');
    $('strText').textContent = `More than 12 bytes: the ${n} bytes are in a separate data buffer. Most comparisons need only the first 4 bytes and do not read that buffer.`;
  }
}
$('str').oninput = drawView;
drawView();
