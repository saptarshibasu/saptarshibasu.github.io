/* source map: name, short, detail, keywords, doc */
const modules = [
  ['main', 'Public API', 'Database, Connection, ClientContext, settings, query results.', 'prepared statement config', 'architecture.md'],
  ['c_api', 'C API', 'C interface to main, which the language packages use.', 'bindings ffi', 'architecture.md'],
  ['antlr4', 'Grammar', 'Cypher grammar (Cypher.g4) and keywords.', 'syntax keyword', 'grammar.md'],
  ['parser', 'Text to tree', 'Makes Statement objects from the parse tree.', 'transformer statement cypher', 'grammar.md'],
  ['binder', 'Names and types', 'Finds each name in the catalog, the list of tables, and checks types.', 'semantic expression', 'architecture.md'],
  ['catalog', 'Schema', 'Tables, indexes, sequences, types, macros, functions.', 'ddl metadata', 'architecture.md'],
  ['planner', 'Logical plan', 'Logical operators and join ordering (join_order/).', 'join cardinality cost', 'architecture.md'],
  ['optimizer', 'Plan rewrites', 'Rules that change the plan: filters near the scan, fewer columns, and more.', 'join sip limit projection push-down semi mask top-k', 'semi_mask_in_scan.md'],
  ['processor', 'Execution', 'Maps to physical operators and runs pipelines.', 'operator pipeline join aggregate copy', 'morsel_parallelism.md'],
  ['expression_evaluator', 'Expressions', 'Evaluates scalar expressions over vectors.', 'filter select case lambda', 'selection_vectors.md'],
  ['function', 'Functions', 'Scalar, aggregate and table functions, casts, graph algorithms (gds/).', 'cast string date shortest path', 'architecture.md'],
  ['graph', 'Graph view', 'Graph interface over tables for recursive queries.', 'recursive traversal gds', 'architecture.md'],
  ['storage', 'Data on disk', 'Tables, indexes, buffer manager, WAL, checkpoint.', 'wal csr index art hash page recovery partition', 'checkpoint_recovery.md'],
  ['transaction', 'Transactions', 'Transaction state and commit ordering.', 'commit rollback mvcc wal', 'checkpoint_recovery.md'],
  ['extension', 'Plug-ins', 'Loads extensions, and contains the hooks that they use.', 'load install duckdb json', 'extensions.md'],
  ['common', 'Shared', 'Types, vectors, file system, task scheduler, exceptions.', 'valuevector thread mask', 'architecture.md']
];
function showModule(m, btn) {
  only($('modules'), btn);
  const [name, short, detail, , doc] = m;
  $('module').innerHTML = `<h3>${name} &middot; ${short}</h3><p>${detail}</p><p><a href="https://github.com/LadybugDB/ladybug/tree/6dacef83c43dff8629d173f2462b7735c863b729/src/${name}">src/${name}/</a>${doc === 'architecture.md' ? '' : ` &nbsp; Doc: <a href="https://github.com/LadybugDB/ladybug/blob/6dacef83c43dff8629d173f2462b7735c863b729/docs/${doc}">${doc}</a>`}</p>`;
}
modules.forEach(m => {
  const b = el('button', {innerHTML: `<b>${m[0]}</b><small>${m[1]}</small>`}, $('modules'));
  b.onclick = () => showModule(m, b);
});
$('search').oninput = e => {
  const q = e.target.value.trim().toLowerCase();
  let first = null;
  modules.forEach((m, i) => {
    const hit = m.slice(0, 4).join(' ').toLowerCase().includes(q);
    $('modules').children[i].hidden = !hit;
    if (hit && first === null) first = i;
  });
  if (first === null) $('module').textContent = 'No module matches.';
  else showModule(modules[first], $('modules').children[first]);
};
showModule(modules[0], $('modules').children[0]);
