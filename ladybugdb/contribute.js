/* contribute */
const tasks = [
  ['Add a function', ['Find a similar function under src/function/', 'Declare it under src/include/function/', 'Register it in src/function/function_collection.cpp', 'Add a .test case under test/test_files/function/']],
  ['Change Cypher syntax', ['Edit src/antlr4/Cypher.g4 (see docs/grammar.md)', 'Transform the new syntax in src/parser/transform/', 'Bind it in src/binder/bind/', 'Plan and execute it, if it needs new behavior', 'Add .test cases, also for the error messages']],
  ['Add an operator', ['Logical operator in src/planner/operator/', 'A case in PlanMapper::mapOperator (src/processor/map/plan_mapper.cpp)', 'Physical operator in src/processor/operator/', 'Implement copy() and reset the state, because the engine can use a plan again', 'Keep the factorization schema valid']],
  ['Optimize a query', ['Set the environment variable LBUG_DUMP_LOGICAL to see the plan before and after', 'Add a pass in src/optimizer/', 'Call it from Optimizer::optimize. Read the comments about the order', 'Add .test cases that compare results']],
  ['Fix a storage bug', ['Read docs/checkpoint_recovery.md first', 'Look in src/storage/ and src/transaction/', 'Reproduce the error in test/transaction/, or in a .test file. There, -RELOADDB closes and opens the database again', 'Change the storage version if the on-disk format changes']],
  ['Add a setting', ['Declare it in src/include/main/settings.h', 'Implement it in src/main/settings.cpp', 'Register it in options[] in src/main/db_config.cpp', 'Add a .test case that sets and reads it']]
];
choices($('tasks'), tasks.map(t => t[0]), i => {
  $('checklist').innerHTML = '';
  tasks[i][1].forEach(step => {
    const l = el('label', {className: 'chk'}, $('checklist'));
    el('input', {type: 'checkbox'}, l);
    el('span', {textContent: step}, l);
  });
});
const commands = [
  `git submodule update --init dataset
make release                  # build
make test                     # build (RelWithDebInfo) and run all tests

# one test case, after make test-build-release
E2E_TEST_FILES_DIRECTORY=test/test_files build/release/test/runner/e2e_test \\
    --gtest_filter="ddl~partitioned.PartitionedCreateHash"`,
  `git submodule update --init dataset
cmake -B build/release -G Ninja -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTS=TRUE .
cmake --build build/release --config Release

# one test case
$env:E2E_TEST_FILES_DIRECTORY = "test/test_files"
build\\release\\test\\runner\\e2e_test.exe --gtest_filter="ddl~partitioned.PartitionedCreateHash"`
];
choices($('osPick'), ['Linux / macOS', 'Windows PowerShell'], i => { $('commands').textContent = commands[i]; });

const testFile = [
  ['-DATASET CSV empty', 'The data to load. "empty" means no data.'],
  ['--', 'The end of the header.'],
  ['-CASE CreateAndRead', 'One test, with a fresh database.'],
  ['-STATEMENT CREATE NODE TABLE T (id INT64 PRIMARY KEY);', 'A Cypher statement to run.'],
  ['---- ok', 'It must succeed.'],
  ['-STATEMENT CREATE (:T {id: 1});', 'Another statement.'],
  ['---- ok', 'It must succeed.'],
  ['-STATEMENT MATCH (t:T) RETURN t.id;', 'A query. The test compares its rows with the lines below.'],
  ['---- 1', 'Exactly one row follows. If you do not set -CHECK_ORDER, the test ignores the row order.'],
  ['1', 'The expected row. A | separates two columns.']
];
choices($('testLines'), testFile.map(l => l[0]), i => { $('testText').textContent = testFile[i][1]; });
