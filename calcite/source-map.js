/* parts: [name, group, what it does, files to start with, extra search words]. "core: x" is a package of core */
const parts = [
  ['core: jdbc', 'Entrance', 'The JDBC driver, its connections, and the tree of schemas that a connection holds.', ['Driver.java', 'CalciteConnectionImpl.java', 'CalciteSchema.java'], 'client session catalog statement'],
  ['core: prepare', 'Entrance', 'Takes one statement through all stages, from text to a program that can run.', ['CalcitePrepareImpl.java', 'Prepare.java', 'CalciteCatalogReader.java'], 'query journey stages'],
  ['core: tools', 'Entrance', 'The parts for programs that do not use JDBC: a planner object, a builder of plans, and fixed sequences of planning stages.', ['Frameworks.java', 'RelBuilder.java', 'Programs.java'], 'library api framework'],
  ['core: config', 'Entrance', 'The settings of a connection and of the whole process.', ['CalciteConnectionProperty.java', 'CalciteSystemProperty.java'], 'options properties'],
  ['core: model', 'Entrance', 'Reads the model file, which lists schemas and tables.', ['ModelHandler.java', 'ClassNameFilter.java'], 'json yaml configuration security allowlist'],
  ['core: sql', 'SQL', 'The tree of a parsed statement, the operators and functions, and the validator, which checks names and types.', ['SqlNode.java', 'validate/SqlValidatorImpl.java', 'fun/SqlStdOperatorTable.java', 'dialect'], 'parser binder functions dialect types'],
  ['core: sql2rel', 'SQL', 'Changes the checked SQL tree into a plan, and removes subqueries that depend on the outer query.', ['SqlToRelConverter.java', 'RelDecorrelator.java', 'RelFieldTrimmer.java'], 'convert correlate decorrelate trim'],
  ['core: schema', 'Catalog', 'The interfaces that a schema and a table must have.', ['Schema.java', 'Table.java', 'ScannableTable.java', 'Statistic.java'], 'catalog adapter view'],
  ['core: rel', 'Plans', 'The steps of a plan, the rules that change them, and the facts about them, such as row counts.', ['RelNode.java', 'core', 'rules/CoreRules.java', 'metadata/RelMetadataQuery.java', 'rel2sql/RelToSqlConverter.java'], 'join aggregate sort filter statistics metadata rule'],
  ['core: rex', 'Plans', 'Expressions inside a step, and the code that makes them simpler.', ['RexNode.java', 'RexSimplify.java', 'RexBuilder.java'], 'expression constant null simplify'],
  ['core: plan', 'Plans', 'The two planners, costs, and traits, which are physical properties such as the order of rows.', ['volcano/VolcanoPlanner.java', 'hep/HepPlanner.java', 'RelTraitSet.java', 'RelOptRule.java'], 'optimizer cost volcano hep convention rule'],
  ['core: materialize', 'Plans', 'Materialized views, and lattices, which are groups of joined tables with stored totals.', ['MaterializationService.java', 'Lattice.java'], 'materialized view tile summary'],
  ['core: adapter/enumerable', 'Execution', 'The steps of Calcite\'s own engine. Each one writes Java code.', ['EnumerableRules.java', 'EnumerableInterpretable.java', 'RexToLixTranslator.java', 'RexImpTable.java'], 'join sort aggregate code generation janino'],
  ['core: interpreter', 'Execution', 'A second engine, which runs a plan without compiled code.', ['Interpreter.java', 'Bindables.java'], 'bindable'],
  ['core: runtime', 'Execution', 'The methods that the written code calls, and the hooks for tests.', ['SqlFunctions.java', 'Hook.java', 'ResultSetEnumerable.java'], 'functions debug trace'],
  ['core: adapter/jdbc', 'Adapters', 'Sends parts of a plan as SQL to another database.', ['JdbcSchema.java', 'JdbcRules.java', 'JdbcToEnumerableConverter.java'], 'push down federation'],
  ['core: adapter/java', 'Adapters', 'Makes a schema from the fields of a Java object.', ['ReflectiveSchema.java'], 'reflection memory objects'],
  ['core: adapter/clone', 'Adapters', 'Loads the tables of another schema into memory, column by column.', ['CloneSchema.java', 'ArrayTable.java', 'ColumnLoader.java'], 'copy memory column'],
  ['core: util', 'Base', 'Graphs, sets of numbers, number mappings and other helpers.', ['ImmutableBitSet.java', 'mapping', 'graph'], 'helper'],
  ['linq4j', 'Base', 'Enumerable, a list of rows that the reader pulls one by one, with its join, sort and group methods. Also trees that describe Java code.', ['Enumerable.java', 'EnumerableDefaults.java', 'tree/Expressions.java'], 'iterator hash join expression'],
  ['server', 'Additions', 'Adds CREATE and DROP statements, and tables in memory.', ['ServerDdlExecutor.java', 'MutableArrayTable.java'], 'ddl create table insert'],
  ['babel', 'Additions', 'A parser that accepts more forms of SQL from other databases.', ['SqlBabelCreateTable.java'], 'parser dialect postgres'],
  ['plus', 'Additions', 'Tables with the data of the TPC-H and TPC-DS tests, and tables about the operating system.', ['tpch/TpchSchema.java', 'tpcds/TpcdsSchema.java', 'os'], 'benchmark tpch'],
  ['piglet', 'Additions', 'Reads programs in the language Pig Latin and makes Calcite plans from them.', ['PigConverter.java', 'Handler.java'], 'pig parser'],
  ['file', 'Adapters', 'Reads CSV and JSON files, and tables in web pages.', ['FileSchemaFactory.java', 'CsvTableScan.java', 'FileRules.java'], 'csv json html'],
  ['example/csv', 'Adapters', 'A small CSV adapter for the tutorial. A good start for your own adapter.', ['CsvSchemaFactory.java', 'CsvTranslatableTable.java'], 'tutorial example'],
  ['arrow', 'Adapters', 'Reads Apache Arrow files.', ['ArrowSchema.java', 'ArrowRules.java'], 'column'],
  ['cassandra', 'Adapters', 'Sends queries to Apache Cassandra.', ['CassandraSchema.java', 'CassandraRules.java'], 'cql'],
  ['druid', 'Adapters', 'Sends queries to Apache Druid.', ['DruidSchema.java', 'DruidRules.java', 'DruidQuery.java'], 'json'],
  ['elasticsearch', 'Adapters', 'Sends queries to Elasticsearch.', ['ElasticsearchSchema.java', 'ElasticsearchRules.java'], 'json search'],
  ['geode', 'Adapters', 'Sends queries to Apache Geode.', ['GeodeSchema.java', 'GeodeRules.java'], 'oql'],
  ['innodb', 'Adapters', 'Reads the data files of the MySQL engine InnoDB without a MySQL server.', ['InnodbSchema.java', 'InnodbRules.java'], 'mysql index'],
  ['kafka', 'Adapters', 'Reads a topic of Apache Kafka as an endless table.', ['KafkaTableFactory.java', 'KafkaStreamTable.java'], 'stream'],
  ['mongodb', 'Adapters', 'Sends queries to MongoDB.', ['MongoSchema.java', 'MongoRules.java'], 'document'],
  ['pig', 'Adapters', 'Runs parts of a plan with Apache Pig.', ['PigSchema.java', 'PigRules.java'], 'hadoop'],
  ['redis', 'Adapters', 'Reads the values of a key in Redis as a table.', ['RedisSchema.java', 'RedisTable.java'], 'key value'],
  ['spark', 'Adapters', 'Runs steps of a plan with Apache Spark.', ['SparkHandlerImpl.java', 'SparkRules.java'], 'engine'],
  ['splunk', 'Adapters', 'Sends searches to Splunk.', ['SplunkSchema.java', 'SplunkPushDownRule.java'], 'search log'],
  ['testkit', 'Tests', 'Shared code for tests, and small test schemas.', ['CalciteAssert.java', 'RelOptFixture.java', 'QuidemTest.java'], 'test fixture'],
  ['ubenchmark', 'Tests', 'Measures the speed of small parts of the code.', ['CodeGenerationBenchmark.java'], 'speed jmh benchmark']
];
// where the files of a module are, if not in org/apache/calcite/adapter/<name>
const home = {linq4j: 'linq4j', server: 'server', babel: 'sql/babel', piglet: 'piglet', plus: 'adapter', testkit: 'test', geode: 'adapter/geode/rel', 'example/csv': 'adapter/csv'};
function folderOf(name) {
  if (name === 'ubenchmark') return 'ubenchmark/src/jmh/java/org/apache/calcite/adapter/enumerable';
  const [module, pack] = name.split(': ');
  return `${module}/src/main/java/org/apache/calcite/${pack || home[module] || 'adapter/' + module}`;
}
const {source: base} = DATABASES.find(d => d.id === 'calcite');
let chosen = 'core: prepare';
function showPart(name) {
  chosen = name;
  const [, , about, files] = parts.find(c => c[0] === name);
  $('groups').querySelectorAll('button').forEach(b => {
    b.classList.toggle('on', b.dataset.name === name);
    b.setAttribute('aria-pressed', b.dataset.name === name);
  });
  const box = $('part');
  box.innerHTML = '';
  el('h3', {textContent: name}, box);
  el('p', {textContent: about}, box);
  const list = el('ul', {}, box);
  files.forEach(f => el('a', {href: `${base}/${folderOf(name)}/${f}`, textContent: f}, el('li', {}, list)));
}
function search() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = parts.filter(c => words.every(w => c.flat().join(' ').toLowerCase().includes(w)));
  $('groups').innerHTML = '';
  [...new Set(found.map(c => c[1]))].forEach(group => {
    el('h3', {textContent: group}, $('groups'));
    const row = el('div', {className: 'modules'}, $('groups'));
    found.filter(c => c[1] === group).forEach(([name, , about]) => {
      const b = el('button', {textContent: name}, row);
      b.dataset.name = name;
      el('small', {textContent: about.split('. ')[0].replace(/\.$/, '')}, b);
      b.onclick = () => showPart(name);
    });
  });
  if (!found.length) el('p', {textContent: 'No entry matches.'}, $('groups'));
  else showPart(found.some(c => c[0] === chosen) ? chosen : found[0][0]);
}
$('search').oninput = search;
search();
