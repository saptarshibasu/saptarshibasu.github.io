/* from text to a logical plan, in the order of the engine */
const words = ['SELECT', 'City', 'FROM', 'orders', 'WHERE', 'amount', '>', '20'];
const tree = ['The syntax tree', 'Query\n  body: Select\n    projection: [Identifier("City")]\n    from:       [Table("orders")]\n    selection:  BinaryOp\n                  left:  Identifier("amount")\n                  op:    Gt\n                  right: Number("20")'];
const plan = ['The logical plan', 'Projection: orders.city\n  Filter: orders.amount > Int64(20)\n    TableScan: orders'];
const block = (parent, [name, text]) => {
  const part = el('div', {}, parent.className === 'panes' ? parent : el('div', {className: 'panes'}, parent));
  el('p', {className: 'label', innerHTML: `<b>${name}</b>`}, part);
  el('pre', {textContent: text}, part);
};
const fig = steps($('figure'), {
  names: ['Next: the words', 'Next: the tree', 'Next: the names', 'Show me'],
  guess: {
    at: 3,
    answers: [
      ['It reports an error', '<b>No.</b> A name without double quotes becomes lower case, so <code>City</code> becomes <code>city</code>.'],
      ['It uses the column city', '<b>✓ Yes.</b> A name without double quotes becomes lower case, so <code>City</code> becomes <code>city</code>.'],
      ['It compares the names and ignores the case', '<b>No.</b> The result is the same here, but the planner changes the name first. <code>City</code> becomes <code>city</code>, and it then searches for exactly this name.']
    ],
    shown: 'It uses the column <code>city</code>. A name without double quotes becomes lower case.'
  },
  draw: i => {
    picture.innerHTML = '';
    if (i < 2) block(picture, ['The text', 'SELECT City FROM orders WHERE amount > 20']);
    if (i === 1) {
      el('p', {className: 'label', innerHTML: '<b>The words</b>'}, picture).style.marginTop = '16px';
      const row = el('div', {className: 'cells'}, picture);
      words.forEach(word => el('div', {className: 'cell', textContent: word}, row));
    }
    if (i === 2) block(picture, tree);
    if (i < 3) return;
    const panes = el('div', {className: 'panes'}, picture);
    block(panes, i === 3 ? tree : plan);
    const table = el('div', {}, panes);
    el('p', {className: 'label', innerHTML: '<b>The table orders in the catalog</b>'}, table);
    const row = el('div', {className: 'cells'}, table);
    columns.forEach(name => el('div', {className: 'cell' + (i === 4 && name !== 'order_id' ? ' on' : ''), textContent: name}, row));
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '220px';
fig.show(0);

ask($('check1'), [
  ['The query returns the cities', 'With double quotes, the name keeps its capital letter. The table has no column <code>City</code>.'],
  ['The planner reports an error', 'With double quotes, the name stays <code>City</code>. The table has only <code>city</code>.', true],
  ['The parser reports an error', 'The grammar is correct. Only the planner knows the columns of the table.']
]);
ask($('check2'), [
  ['It starts a transaction', 'The library that parses SQL knows this statement, but the engine has no plan for it.'],
  ['The planner refuses the statement', 'The grammar is correct, but the engine has no plan for this statement. The message is <code>Unsupported SQL statement: BEGIN</code>.', true]
]);

/* real error messages */
const errs = [
  ['SELEC 1', 'ParserError("Expected: an SQL statement, found: SELEC at Line: 1, Column: 1")', 'Parser: the text is not SQL.'],
  ['BEGIN', 'This feature is not implemented: Unsupported SQL statement: BEGIN', 'Planner: valid SQL that the engine has no plan for.'],
  ['SELECT * FROM nothere', "Error during planning: table 'datafusion.public.nothere' not found", 'Catalog: the message shows the full name of the table that it did not find.'],
  ['SELECT nme FROM v', "Schema error: No field named nme. Did you mean 'v.name'?", 'Planner: no table in FROM has this column.'],
  ['SELECT sume(1)', "Error during planning: Invalid function 'sume'. Did you mean 'sum'?", 'Planner: the session has no function with this name.'],
  ["SELECT abs('x')", "Error during planning: Function 'abs' expects Numeric but received String.", 'Function signature: the name is correct, but the type is not.'],
  ["SELECT CAST('abc' AS INT)", "Cast error: Cannot cast string 'abc' to value of Int32 type", 'Optimizer: it computes constants before the query runs, so the query fails before it reads data. try_cast returns NULL and no error.']
];
choices($('errs'), errs.map(e => e[0]), i => {
  $('errOut').textContent = errs[i][1];
  $('errText').textContent = errs[i][2];
});
