/* crates: [name, group, what it does, files to start with, extra search words] */
const crates = [
  ['core', 'Entry point', 'SessionContext, DataFrame, and the planner that turns a logical plan into a physical one.', ['src/execution/context/mod.rs', 'src/execution/session_state.rs', 'src/physical_planner.rs', 'src/dataframe/mod.rs'], 'session sql join'],
  ['session', 'Entry point', 'The interfaces that a session, a catalog and a table must have.', ['src/session.rs', 'src/table.rs'], 'tableprovider catalog insert delete update'],
  ['sql', 'Planning', 'Parses SQL with the sqlparser library, checks names, builds the logical plan. Can also turn a plan back into SQL.', ['src/parser.rs', 'src/planner.rs', 'src/select.rs', 'src/unparser'], 'binder dialect statement'],
  ['expr', 'Planning', 'Logical plan nodes, logical expressions, and the traits for user-defined functions.', ['src/logical_plan/plan.rs', 'src/expr.rs', 'src/udf.rs'], 'udf udaf udwf builder'],
  ['expr-common', 'Planning', 'What logical and physical expressions share: operators, signatures, type coercion, value ranges.', ['src/operator.rs', 'src/signature.rs', 'src/type_coercion.rs', 'src/interval_arithmetic.rs'], 'columnarvalue accumulator'],
  ['optimizer', 'Planning', 'Type coercion and the rules that rewrite logical plans.', ['src/analyzer/mod.rs', 'src/optimizer.rs', 'src/push_down_filter.rs'], 'pushdown decorrelate simplify cast'],
  ['physical-optimizer', 'Planning', 'Rules that rewrite physical plans: join sides, repartitioning, sorting, limits.', ['src/optimizer.rs', 'src/join_selection.rs'], 'enforce distribution statistics topk'],
  ['physical-plan', 'Running', 'All operators: joins, aggregation, sort, repartition, windows. Also spilling.', ['src/execution_plan.rs', 'src/joins', 'src/aggregates', 'src/sorts', 'src/spill'], 'hash join spill exchange explain'],
  ['physical-expr', 'Running', 'Expressions that can be evaluated on a batch, orderings and partitioning.', ['src/expressions', 'src/partitioning.rs'], 'evaluate cast binary literal in list'],
  ['physical-expr-adapter', 'Running', 'Rewrites expressions when a file has a different schema from the table.', ['src/schema_rewriter.rs'], 'schema evolution missing column'],
  ['physical-expr-common', 'Running', 'The PhysicalExpr interface, sort expressions and metrics.', ['src/physical_expr.rs', 'src/sort_expr.rs', 'src/metrics'], 'shared trait'],
  ['execution', 'Running', 'Memory pools, temporary files, caches and object stores.', ['src/runtime_env.rs', 'src/memory_pool/mod.rs', 'src/disk_manager.rs', 'src/cache'], 'memory limit spill buffer cache'],
  ['common-runtime', 'Running', 'Starts background tasks that stop when their owner is dropped.', ['src/common.rs', 'src/join_set.rs'], 'tokio thread cancel'],
  ['catalog', 'Tables and files', 'In-memory catalogs, in-memory tables, views, streams and information_schema.', ['src/memory/table.rs', 'src/view.rs', 'src/information_schema.rs'], 'memtable delete update ddl'],
  ['catalog-listing', 'Tables and files', 'A table made of all files under a folder, with folder partitions.', ['src/table.rs', 'src/helpers.rs'], 'hive partition listingtable insert'],
  ['datasource', 'Tables and files', 'Shared parts of file scans and file writes.', ['src/file_scan_config', 'src/file_groups.rs', 'src/write/demux.rs'], 'scan work stealing sink copy'],
  ['datasource-parquet', 'Tables and files', 'Reads and writes Parquet, and skips parts of files.', ['src/opener/mod.rs', 'src/row_group_filter.rs', 'src/page_filter.rs', 'src/sink.rs'], 'row group page index bloom pushdown'],
  ['datasource-csv', 'Tables and files', 'Reads and writes CSV.', ['src/source.rs', 'src/file_format.rs'], ''],
  ['datasource-json', 'Tables and files', 'Reads and writes JSON.', ['src/source.rs', 'src/file_format.rs'], 'ndjson'],
  ['datasource-arrow', 'Tables and files', 'Reads and writes Arrow IPC files.', ['src/source.rs', 'src/file_format.rs'], 'feather'],
  ['datasource-avro', 'Tables and files', 'Reads and writes Avro. An optional feature.', ['src/source.rs', 'src/file_format.rs'], ''],
  ['pruning', 'Tables and files', 'Decides from minimum and maximum values whether data can be skipped.', ['src/pruning_predicate.rs'], 'statistics zone map'],
  ['functions', 'Functions', 'Built-in scalar functions, by package: strings, math, dates, regular expressions.', ['src/lib.rs', 'src/string', 'src/datetime'], 'upper date_trunc'],
  ['functions-nested', 'Functions', 'Functions on arrays, maps and structs.', ['src/lib.rs'], 'array list'],
  ['functions-aggregate', 'Functions', 'Aggregates such as sum, avg and count.', ['src/sum.rs', 'src/average.rs'], 'accumulator group by'],
  ['functions-aggregate-common', 'Functions', 'Helpers for writing aggregates, such as minimum and maximum, and t-digest.', ['src/min_max.rs', 'src/tdigest.rs'], 'accumulator shared'],
  ['functions-window', 'Functions', 'Window functions such as row_number and lag.', ['src/row_number.rs', 'src/lead_lag.rs'], 'over rank'],
  ['functions-window-common', 'Functions', 'Helpers for writing window functions.', ['src/partition.rs', 'src/expr.rs'], 'shared'],
  ['functions-table', 'Functions', 'Table functions: generate_series and range.', ['src/generate_series.rs'], 'from'],
  ['spark', 'Functions', 'Functions that behave like those of Apache Spark. Optional.', ['src/lib.rs'], 'ansi'],
  ['proto', 'Exchange', 'Turns plans into bytes and back, with Protocol Buffers.', ['src/bytes/mod.rs', 'src/logical_plan/mod.rs'], 'serialize distributed'],
  ['proto-common', 'Exchange', 'Turns basic types, such as schemas and scalar values, into bytes and back.', ['src/to_proto', 'src/from_proto'], 'serialize protobuf'],
  ['proto-models', 'Exchange', 'The structs generated from the Protocol Buffers definitions of plans.', ['src/generated'], 'serialize protobuf'],
  ['substrait', 'Exchange', 'Turns plans into Substrait, a format shared by several engines, and back.', ['src/logical_plan'], 'serialize interoperability'],
  ['ffi', 'Exchange', 'A stable C interface, so that tables and functions can come from a separately built library.', ['src/table_provider.rs', 'src/udf'], 'plugin python abi extension'],
  ['common', 'Base', 'Errors, settings, scalar values, schemas and statistics.', ['src/config.rs', 'src/scalar/mod.rs', 'src/dfschema.rs', 'src/stats.rs'], 'options null'],
  ['doc', 'Base', 'The structure that holds the documentation of a function.', ['src/lib.rs'], 'documentation'],
  ['macros', 'Base', 'The user_doc macro, which writes that documentation from the source text.', ['src/user_doc.rs'], 'documentation procedural'],
  ['sqllogictest', 'Tests', 'The SQL tests: files with a statement and the result it must give.', ['test_files'], 'slt test'],
  ['wasmtest', 'Tests', 'Checks that the crates can be compiled to WebAssembly.', ['src/lib.rs'], 'browser wasm']
];
const {source: base, version} = DATABASES.find(d => d.id === 'datafusion');
let chosen = 'core';
function showCrate(name) {
  chosen = name;
  const [, , about, files] = crates.find(c => c[0] === name);
  $('groups').querySelectorAll('button').forEach(b => {
    b.classList.toggle('on', b.dataset.name === name);
    b.setAttribute('aria-pressed', b.dataset.name === name);
  });
  const box = $('crate');
  box.innerHTML = '';
  el('h3', {textContent: `datafusion/${name}`}, box);
  el('p', {textContent: about}, box);
  const list = el('ul', {}, box);
  files.forEach(f => el('a', {href: `${base}/datafusion/${name}/${f}`, textContent: f}, el('li', {}, list)));
  if (name === 'wasmtest') return; // not published
  const p = el('p', {}, box);
  el('a', {href: `https://docs.rs/datafusion-${name}/${version}`.replace('datafusion-core/', 'datafusion/'), textContent: 'API documentation'}, p);
}
function search() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = crates.filter(c => words.every(w => c.flat().join(' ').toLowerCase().includes(w)));
  $('groups').innerHTML = '';
  [...new Set(found.map(c => c[1]))].forEach(group => {
    el('h3', {textContent: group}, $('groups'));
    const row = el('div', {className: 'modules'}, $('groups'));
    found.filter(c => c[1] === group).forEach(([name, , about]) => {
      const b = el('button', {textContent: name}, row);
      b.dataset.name = name;
      el('small', {textContent: about.split('. ')[0].replace(/\.$/, '')}, b);
      b.onclick = () => showCrate(name);
    });
  });
  if (!found.length) el('p', {textContent: 'No crate matches.'}, $('groups'));
  else showCrate(found.some(c => c[0] === chosen) ? chosen : found[0][0]);
}
$('search').oninput = search;
search();
