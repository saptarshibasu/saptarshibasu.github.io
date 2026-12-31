/* a new function: written, registered, used. Each step: is it in the program, is it in the list, the result */
const moments = [
  [false, false, 'error: <code>Invalid function \'with_tax\'</code>'],
  [true, false, 'not run again yet'],
  [true, true, 'not run again yet'],
  [true, true, '?'],
  [true, true, 'two rows']
];
const fig = steps($('figure'), {
  names: ['Next: write it', 'Next: register it', 'Next: the query', 'Show me'],
  notes: {4: 'The planner converts the column. The function gives its types to the engine, as a built-in function does.'},
  draw: i => {
    const [written, known, result] = moments[i];
    picture.innerHTML = '';
    const line = (name, text) => el('p', {className: 'label', innerHTML: `<b>${name}:</b> ${text}`}, picture);
    const cells = list => {
      const row = el('div', {className: 'cells'}, picture);
      list.forEach(([text, small, mark]) => el('div', {className: 'cell' + (mark || ''), innerHTML: `<b>${text}</b><small>${small}</small>`}, row));
    };
    line('Your program', 'your own code');
    cells([['with_tax', written ? 'BIGINT to BIGINT' : 'not written', written ? i === 1 ? ' changed' : '' : ' free']]);
    line('Engine', 'the functions that it knows');
    cells([['abs', 'built-in'], ['round', 'built-in'], ['upper', 'built-in'],
      ['with_tax', known ? 'yours' : 'not there', known ? i === 2 ? ' changed' : '' : ' free']]);
    line('Query', '<code>SELECT with_tax(a) FROM t;</code>');
    line('Result', result);
    if (i === 4) cells([['100', 'INT', ''], ['&rarr; 100', 'BIGINT'], ['&rarr; 119', 'with_tax', ' on']]);
    if (i === 4) cells([['NULL', 'INT', ''], ['&rarr; NULL', 'BIGINT'], ['&rarr; NULL', 'with_tax', ' on']]);
  }
});
const picture = el('div', {}, fig.picture);
fig.picture.style.minHeight = '330px';
fig.show(0);


/* extension points in the order of a query: [button, title, text, write, register, example] */
const points = [
  ['Syntax', 'New syntax and operators', 'Gives meaning to operators, types or FROM clauses that the parser accepts but the planner does not know.',
    'ExprPlanner, TypePlanner or RelationPlanner', 'register_expr_planner, register_relation_planner. For TypePlanner, SessionStateBuilder', 'an arrow operator that reads a field of a JSON text'],
  ['Catalog', 'Your own catalog', 'Names the tables that exist. It can ask a remote service.',
    'CatalogProvider, SchemaProvider', 'register_catalog', 'a catalog that several programs share'],
  ['Table', 'Your own data source', 'Returns a scan operator for chosen columns, filters and limit.',
    'TableProvider', 'register_table', 'a table on a web service or on your own storage engine'],
  ['File format', 'Your own file format', 'Lets CREATE EXTERNAL TABLE and COPY use a new format.',
    'FileFormat, FileFormatFactory', 'register_file_format', 'a tab-separated format'],
  ['Function', 'Your own function', 'Scalar, aggregate, window or table function.',
    'ScalarUDFImpl, AggregateUDFImpl, WindowUDFImpl or TableFunctionImpl', 'register_udf, register_udaf, register_udwf, register_udtf', 'a distance between two points'],
  ['Logical rule', 'A rewrite of the logical plan', 'Gets the logical plan, or each node of it, and can change it.',
    'OptimizerRule or AnalyzerRule', 'add_optimizer_rule, add_analyzer_rule', 'a filter that shows each customer only their own rows'],
  ['Physical rule', 'A rewrite of the physical plan', 'Gets the chosen algorithms and partitions, and can change them.',
    'PhysicalOptimizerRule', 'SessionStateBuilder', 'a rule that divides a plan into parts for several machines'],
  ['Resources', 'Memory, disk and stores', 'Controls memory limits, temporary files and the stores of files.',
    'MemoryPool, ObjectStore', 'RuntimeEnvBuilder, register_object_store', 'one memory limit for the whole application']
];
choices($('points'), points.map(p => p[0]), i => {
  const [, name, text, write, reg, ex] = points[i];
  $('pName').textContent = name;
  $('pText').textContent = text;
  $('pWrite').textContent = write;
  $('pReg').textContent = reg;
  $('pEx').textContent = ex;
});
