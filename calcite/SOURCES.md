# Apache Calcite sources

Repository: https://github.com/apache/calcite, version 1.44.0-SNAPSHOT, commit `a7e5e3cdc36be7ee4eb73e7f94e565a73870209b`.

Read it with `python tools/source.py calcite`.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## Running it

Built from the recorded commit with JDK 21, in a clone of the source folder beside it, so that the source
folder gets no build output: `git clone --shared <source folder> {builds}/calcite/src`, a checkout of the
recorded commit, then in that folder `./gradlew --no-daemon --no-scan --max-workers=4 :buildSqllineClasspath`.
The task makes one JAR file that names all modules, adapters and the HSQLDB test data on its class path.

`Run.java`, in the folder `examples`, sends the statements to the JDBC driver and prints rows, plans, generated code and
errors. Its comment lists its commands. `shop.json` is the model, and the CSV files in `data` are its tables. The
system property in the command permits the classes that the model names: without it, Calcite loads none.

Command: `java -Dcalcite.model.classes.allowed=org.apache.calcite.,org.hsqldb. -cp {builds}/calcite/src/build/libs/sqllineClasspath.jar {examples}/Run.java {examples} {file}`

`python tools/run.py calcite --check` runs all examples.

## index.html

No source file recorded.
- `README.md`
- `site/_docs/index.md`
- `core/src/main/java/org/apache/calcite/jdbc/CalciteMetaImpl.java`
- `site/_docs/powered_by.md`
- `build.gradle.kts`
- `settings.gradle.kts`
- `core/src/main/java/org/apache/calcite/jdbc/CalciteConnectionImpl.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableInterpretable.java`
- `LICENSE`

## source-map.html

- `settings.gradle.kts`
- `core/build.gradle.kts`
- `linq4j/build.gradle.kts`
- `file/build.gradle.kts`

## query-journey.html

- `core/src/main/java/org/apache/calcite/prepare/CalcitePrepareImpl.java`
- `core/src/main/java/org/apache/calcite/prepare/Prepare.java`
- `core/src/main/java/org/apache/calcite/sql/parser/SqlParser.java`
- `core/src/main/java/org/apache/calcite/sql/validate/SqlValidatorImpl.java`
- `core/src/main/java/org/apache/calcite/sql2rel/SqlToRelConverter.java`
- `core/src/main/java/org/apache/calcite/tools/Programs.java`
- `core/src/main/java/org/apache/calcite/plan/volcano/VolcanoPlanner.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableInterpretable.java`
- `core/src/main/java/org/apache/calcite/jdbc/CalciteMetaImpl.java`
- `core/src/main/java/org/apache/calcite/runtime/Hook.java`

## clients.html

- `core/src/main/java/org/apache/calcite/jdbc/Driver.java`
- `core/src/main/java/org/apache/calcite/jdbc/CalciteConnectionImpl.java`
- `core/src/main/java/org/apache/calcite/model/ModelHandler.java`
- `core/src/main/java/org/apache/calcite/config/CalciteConnectionProperty.java`
- `core/src/main/java/org/apache/calcite/config/Lex.java`
- `core/src/main/java/org/apache/calcite/runtime/ResultSetEnumerable.java`
- `file/src/main/java/org/apache/calcite/adapter/file/CsvEnumerator.java`
- `core/src/main/java/org/apache/calcite/model/ClassNameFilter.java`
- `core/src/main/java/org/apache/calcite/jdbc/CalciteMetaImpl.java`
- `core/src/main/java/org/apache/calcite/prepare/RelOptTableImpl.java`
- `plus/src/main/java/org/apache/calcite/chinook/ChinookAvaticaServer.java`

## processes.html

- `core/src/main/java/org/apache/calcite/util/NameMap.java`
- `core/src/main/java/org/apache/calcite/rel/type/RelDataTypeFactoryImpl.java`
- `core/src/main/java/org/apache/calcite/rel/metadata/JaninoRelMetadataProvider.java`
- `core/src/main/java/org/apache/calcite/materialize/MaterializationService.java`
- `spark/src/main/java/org/apache/calcite/adapter/spark/SparkHandlerImpl.java`

## memory.html

- `linq4j/src/main/java/org/apache/calcite/linq4j/EnumerableDefaults.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableWindow.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableRules.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableLimitSort.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/JavaRowFormat.java`
- `core/src/main/java/org/apache/calcite/adapter/clone/CloneSchema.java`
- `core/src/main/java/org/apache/calcite/adapter/clone/ArrayTable.java`
- `core/src/main/java/org/apache/calcite/config/CalciteSystemProperty.java`

## catalog.html

- `core/src/main/java/org/apache/calcite/schema/Table.java`
- `core/src/main/java/org/apache/calcite/schema/Statistic.java`
- `core/src/main/java/org/apache/calcite/prepare/RelOptTableImpl.java`
- `core/src/main/java/org/apache/calcite/model/ModelHandler.java`
- `file/src/main/java/org/apache/calcite/adapter/file/FileSchema.java`
- `server/src/main/java/org/apache/calcite/server/ServerDdlExecutor.java`
- `core/src/main/java/org/apache/calcite/schema/impl/ViewTable.java`
- `core/src/main/java/org/apache/calcite/jdbc/JavaTypeFactoryImpl.java`
- `core/src/main/java/org/apache/calcite/rel/type/RelDataTypeSystemImpl.java`

## writes.html

- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcRules.java`
- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcTable.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableTableModify.java`
- `server/src/main/java/org/apache/calcite/server/MutableArrayTable.java`
- `core/src/main/java/org/apache/calcite/schema/ModifiableTable.java`

## parsing.html

- `core/src/main/codegen/templates/Parser.jj`
- `core/src/main/codegen/default_config.fmpp`
- `server/src/main/codegen/config.fmpp`
- `core/src/main/java/org/apache/calcite/sql/validate/SqlValidatorImpl.java`
- `core/src/main/java/org/apache/calcite/sql/validate/SqlValidatorScope.java`
- `core/src/main/java/org/apache/calcite/sql/validate/implicit/TypeCoercionImpl.java`
- `core/src/main/java/org/apache/calcite/sql/fun/SqlCoalesceFunction.java`
- `core/src/main/java/org/apache/calcite/sql/validate/SqlConformanceEnum.java`
- `core/src/main/java/org/apache/calcite/sql2rel/SqlToRelConverter.java`

## query-planning.html

- `file/src/main/java/org/apache/calcite/adapter/file/CsvProjectTableScanRule.java`
- `core/src/main/java/org/apache/calcite/rel/rules/CoreRules.java`
- `core/src/main/java/org/apache/calcite/plan/RelOptRules.java`
- `core/src/main/java/org/apache/calcite/tools/Programs.java`
- `core/src/main/java/org/apache/calcite/plan/volcano/VolcanoPlanner.java`
- `core/src/main/java/org/apache/calcite/plan/hep/HepPlanner.java`
- `core/src/main/java/org/apache/calcite/plan/Convention.java`
- `core/src/main/java/org/apache/calcite/plan/RelTrait.java`
- `core/src/main/java/org/apache/calcite/plan/volcano/VolcanoCost.java`
- `core/src/main/java/org/apache/calcite/rel/metadata/RelMdUtil.java`
- `core/src/main/java/org/apache/calcite/rel/rules/JoinPushThroughJoinRule.java`
- `core/src/main/java/org/apache/calcite/rel/rules/LoptOptimizeJoinRule.java`

## query-planning-views.html

- `core/src/main/java/org/apache/calcite/materialize/MaterializationService.java`
- `core/src/main/java/org/apache/calcite/plan/SubstitutionVisitor.java`
- `core/src/main/java/org/apache/calcite/plan/RelOptMaterializations.java`
- `core/src/main/java/org/apache/calcite/materialize/Lattice.java`
- `core/src/main/java/org/apache/calcite/rel/rules/AggregateStarTableRule.java`
- `core/src/main/java/org/apache/calcite/model/JsonLattice.java`

## query-execution.html

- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableInterpretable.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableCalc.java`
- `linq4j/src/main/java/org/apache/calcite/linq4j/Enumerator.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableRules.java`
- `core/src/main/java/org/apache/calcite/interpreter/Interpreter.java`
- `core/src/main/java/org/apache/calcite/interpreter/Bindables.java`

## query-execution-joins.html

- `linq4j/src/main/java/org/apache/calcite/linq4j/EnumerableDefaults.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableJoinRule.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableIEJoin.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableAsofJoin.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableAggregate.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableWindow.java`
- `core/src/main/java/org/apache/calcite/sql2rel/RelDecorrelator.java`

## functions.html

- `core/src/main/java/org/apache/calcite/sql/fun/SqlLibrary.java`
- `core/src/main/java/org/apache/calcite/sql/fun/SqlStdOperatorTable.java`
- `core/src/main/java/org/apache/calcite/sql/fun/SqlLibraryOperators.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/RexImpTable.java`
- `core/src/main/java/org/apache/calcite/runtime/SqlFunctions.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/NullPolicy.java`
- `core/src/main/java/org/apache/calcite/rex/RexSimplify.java`
- `core/src/main/java/org/apache/calcite/rel/rules/AggregateReduceFunctionsRule.java`
- `core/src/main/java/org/apache/calcite/schema/impl/ScalarFunctionImpl.java`
- `core/src/main/java/org/apache/calcite/schema/impl/AggregateFunctionImpl.java`

## data-sources.html

- `core/src/main/java/org/apache/calcite/schema/ProjectableFilterableTable.java`
- `core/src/main/java/org/apache/calcite/schema/TranslatableTable.java`
- `mongodb/src/main/java/org/apache/calcite/adapter/mongodb/MongoRules.java`
- `cassandra/src/main/java/org/apache/calcite/adapter/cassandra/CassandraRules.java`
- `file/src/main/java/org/apache/calcite/adapter/file/FileSchema.java`
- `file/src/main/java/org/apache/calcite/adapter/file/CsvEnumerator.java`
- `file/src/main/java/org/apache/calcite/adapter/file/JsonEnumerator.java`
- `mongodb/src/main/java/org/apache/calcite/adapter/mongodb/MongoFilter.java`
- `pig/src/main/java/org/apache/calcite/adapter/pig/PigFilter.java`
- `pig/src/main/java/org/apache/calcite/adapter/pig/PigJoin.java`
- `kafka/src/main/java/org/apache/calcite/adapter/kafka/KafkaMessageEnumerator.java`

## data-sources-jdbc.html

- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcSchema.java`
- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcConvention.java`
- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcRules.java`
- `core/src/main/java/org/apache/calcite/adapter/jdbc/JdbcToEnumerableConverter.java`
- `core/src/main/java/org/apache/calcite/rel/rel2sql/RelToSqlConverter.java`
- `core/src/main/java/org/apache/calcite/sql/SqlDialect.java`
- `core/src/main/java/org/apache/calcite/runtime/ResultSetEnumerable.java`
- `core/src/main/java/org/apache/calcite/adapter/enumerable/EnumerableBatchNestedLoopJoinRule.java`

## extensions.html

- `core/src/main/java/org/apache/calcite/schema/FilterableTable.java`
- `example/csv/src/main/java/org/apache/calcite/adapter/csv/CsvFilterableTable.java`
- `core/src/main/java/org/apache/calcite/tools/Frameworks.java`
- `core/src/main/java/org/apache/calcite/tools/Planner.java`
- `core/src/main/java/org/apache/calcite/tools/RelBuilder.java`
- `core/src/main/java/org/apache/calcite/runtime/Hook.java`
- `core/src/main/java/org/apache/calcite/plan/RelRule.java`
- `core/src/main/java/org/apache/calcite/model/ClassNameFilter.java`
- `core/src/main/java/org/apache/calcite/config/CalciteSystemProperty.java`

## contribute.html

- `core/src/test/resources/sql/offset.iq`
- `testkit/src/main/java/org/apache/calcite/test/QuidemTest.java`
- `core/src/test/java/org/apache/calcite/test/RelOptRulesTest.java`
- `testkit/src/main/java/org/apache/calcite/test/DiffRepository.java`
- `site/develop/index.md`
- `site/_docs/howto.md`
- `.github/pull_request_template.md`

## core-ideas.html

A summary: see the pages it links to.
