/* the plan of one query after each rule that changes it. rulePlans in lesson.js explains the fields */
const logical = 'Logical optimizer', improve = 'Physical optimizer';
const written = {
  name: 'Start', stage: 'The plan as you wrote it',
  plan: 'Projection: city\n  Filter: amount > 10 + 10 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders',
  changes: [
    {kind: 'problem', to: [1], now: '10 + 10', text: 'The result of this calculation is always 20. One calculation before the query is sufficient.'},
    {kind: 'problem', to: [1, 2], now: 'city IN (subquery)', text: 'The filter contains a second query. A join can compare the two tables.'},
    {kind: 'problem', to: [6], now: 'order_id', text: 'No other line uses this column.'}
  ]
};
const coerced = {
  name: 'type_coercion', stage: 'Analyzer',
  plan: written.plan.replace('amount >', 'CAST(amount AS Int64) >'),
  changes: [{kind: 'changed', from: [1], to: [1], was: 'amount', now: 'CAST(amount AS Int64)',
    text: '<code>amount</code> is an Int32, and the constants are Int64. A comparison needs the same type on both sides, so the rule adds a cast, a change of the type.'}]
};
const constant = '10 + 10 becomes 20. The engine does not have to compute it again for the rows.';
const simplified = {
  name: 'simplify_expressions', stage: logical,
  plan: written.plan.replace('10 + 10', '20'),
  changes: [
    {kind: 'changed', from: [1], to: [1], was: '10 + 10', now: '20', text: constant},
    {kind: 'changed', from: [1], to: [1], was: 'CAST(amount AS Int64)', now: 'amount', text: 'The cast is now on the constant: the 20 became an Int32. So no <code>amount</code> needs a cast.'}
  ]
};
const joinPlan = key => `Projection: city\n  Filter: amount > 20\n    LeftSemi Join: ${key}\n      Projection: order_id, city, amount\n        TableScan: orders\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities`;
const joinChanges = [
  {kind: 'changed', from: [1], to: [1], was: 'AND city IN (subquery)', text: 'The filter does not test the city now, because the join does it.'},
  {kind: 'changed', from: [2], to: [2], was: 'Subquery:', now: 'LeftSemi Join:', text: 'The subquery becomes a semi join. It keeps an order if its city has a match in <code>cities</code>. The planner can then choose a fast join algorithm.'},
  {kind: 'moved', from: [3, 4, 5], to: [5, 6, 7], text: 'The lines of the subquery are now the second input of the join. Left in <code>LeftSemi</code> means that the result has rows of the first input, the orders.'}
];
const decorrelated = {name: 'decorrelate_predicate_subquery', stage: logical, plan: joinPlan('filter city = name'), changes: joinChanges};
const keyed = {
  name: 'extract_equijoin_predicate', stage: logical, plan: joinPlan('city = name'),
  changes: [{kind: 'changed', from: [2], to: [2], was: 'filter city = name', now: 'city = name',
    text: 'The condition becomes a key of the join, because it compares two columns with <code>=</code>. With a key, the planner can use a hash join. Without a key, it uses a nested loop join, which compares each row with each row.'}]
};
const lowered = {
  name: 'push_down_filter', stage: logical,
  plan: 'Projection: city\n  LeftSemi Join: city = name\n    Projection: order_id, city, amount\n      Filter: amount > 20\n        TableScan: orders, partial_filters=[amount > 20]\n    Projection: name\n      Filter: country = "DE"\n        TableScan: cities',
  changes: [
    {kind: 'moved', from: [1], to: [3], text: 'The filter is now below the join, next to the table. The join gets only orders above 20, so it has less work.'},
    {kind: 'changed', from: [4], to: [4], now: 'partial_filters=[amount > 20]', text: 'The scan gets a copy of the filter, to skip parts of the file. Partial means that the scan can still return other rows, so the filter line stays.'}
  ]
};
const narrowed = {
  name: 'optimize_projections', stage: logical,
  plan: 'LeftSemi Join: city = name\n  Projection: city\n    Filter: amount > 20\n      TableScan: orders projection=[city, amount], partial_filters=[amount > 20]\n  Projection: name\n    Filter: country = "DE"\n      TableScan: cities projection=[name, country]',
  changes: [
    {kind: 'changed', from: [4, 7], to: [3, 6], now: ['projection=[city, amount]', 'projection=[name, country]'], text: 'Each scan gets the list of columns that the lines above it use. The scan of <code>orders</code> does not read <code>order_id</code>.'},
    {kind: 'changed', from: [2], to: [1], was: 'order_id, city, amount', now: 'city', text: 'The join and the result need only <code>city</code>. The filter below has already used <code>amount</code>.'},
    {kind: 'removed', from: [0], text: 'The join now returns only <code>city</code>, so this line has nothing to remove.'}
  ]
};
const physical = {
  name: 'Physical planner', stage: 'Each line gets an algorithm', fresh: true,
  plan: 'HashJoinExec: mode=CollectLeft, join_type=LeftSemi, on=[(city, name)]\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory',
  changes: [
    {kind: 'changed', from: [0], to: [0], was: 'LeftSemi Join', now: ['HashJoinExec', 'mode=CollectLeft'], text: 'The join has a key, so it becomes a hash join. CollectLeft means that the engine holds the first input in memory. Here these are the orders.'},
    {kind: 'changed', from: [1, 2, 4, 5], to: [1, 2, 4, 5], text: 'Each line is now an operator, the code that does this work. Its columns or condition stay the same.'},
    {kind: 'changed', from: [3, 6], to: [3, 6], was: 'partial_filters=[amount > 20]', text: 'Each scan now names its data: a file, or a table in memory. The copy of the filter is not in the scan now. The rule FilterPushdown adds it again.'}
  ]
};
const swapped = {
  name: 'join_selection', stage: improve,
  plan: 'HashJoinExec: mode=CollectLeft, join_type=RightSemi, on=[(name, city)]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]',
  changes: [
    {kind: 'moved', from: [4, 5, 6], to: [1, 2, 3], text: '<code>cities</code> is now the first input, the one in memory. The planner estimates 1 row of <code>cities</code> and 6 rows of <code>orders</code>, and the smaller input needs less memory.'},
    {kind: 'changed', from: [0], to: [0], was: ['LeftSemi', '(city, name)'], now: ['RightSemi', '(name, city)'], text: 'The orders are now the second input, the right one. The join must still return orders, so LeftSemi becomes RightSemi.'}
  ]
};
const test = 'predicate=amount > 20, pruning_predicate=amount_null_count != row_count AND amount_max > 20';
const tested = {
  name: 'FilterPushdown', stage: improve,
  plan: `${swapped.plan}, ${test}`,
  changes: [{kind: 'changed', from: [6], to: [6], now: test,
    text: 'The scan gets the filter, and a test that uses only the <a href="data-sources-parquet.html">statistics of a row group</a>. If the largest amount is not above 20, the scan skips the row group.'}]
};
const joined = {
  name: 'ProjectionPushdown', stage: improve,
  plan: 'HashJoinExec: mode=CollectLeft, join_type=RightSemi, on=[(name, city)]\n  FilterExec: country = DE, projection=[name]\n    DataSourceExec: cities, in memory\n  FilterExec: amount > 20, projection=[city]\n    ' + tested.plan.split('\n')[6].trim(),
  changes: [
    {kind: 'removed', from: [1, 4], text: 'These two operators only selected a column.'},
    {kind: 'changed', from: [2, 5], to: [1, 3], now: ['projection=[name]', 'projection=[city]'], text: 'The filter below each of them now selects the column. The result is the same, with one operator less for each input.'}
  ]
};
const dynamic = {
  name: 'FilterPushdown(Post)', stage: improve,
  plan: joined.plan.replace('predicate=amount > 20,', 'predicate=amount > 20 AND DynamicFilter [ empty ],'),
  changes: [{kind: 'changed', from: [4], to: [4], now: 'AND DynamicFilter [ empty ]',
    text: 'The scan gets a place for a <a href="query-execution-joins.html#dynamic">dynamic filter</a>. It is empty until the query runs. Then the join writes the names of its cities into it, and the scan can skip more data.'}]
};

/* the figure */
const few = rulePlans([written, {...simplified, changes: [{kind: 'changed', from: [1], to: [1], was: '10 + 10', now: '20', text: constant}]},
  {...decorrelated, plan: keyed.plan}, lowered, narrowed, {plan: narrowed.plan, changes: [
    {kind: 'earlier', step: 2, text: 'The constant: the engine does not compute 10 + 10 for the rows.'},
    {kind: 'earlier', step: 3, text: 'The subquery: a join compares the two tables.'},
    {kind: 'earlier', step: 4, text: 'The filter: the join gets fewer orders, and the scan can skip parts of the file.'},
    {kind: 'earlier', step: 5, text: 'The columns: the scan does not read <code>order_id</code>.'}
  ]}]);
const fig = steps($('figure'), {
  names: ['Next: the constant', 'Next: the subquery', 'Next: the filter', 'Next: the columns', 'Next: first and last plan'],
  draw: i => i < 5 ? few.draw(plans, i, i ? undefined : ['', '<b>The plan at the start</b>'])
    : few.draw(plans, i, ['<b>The plan at the start</b>', '<b>The plan after the four rules</b>'], 0)
});
const plans = el('div', {}, fig.picture);
fig.show(0);

/* every rule that changes the plan */
const rules = [written, coerced, simplified, decorrelated, keyed, lowered, narrowed, physical, swapped, tested, joined, dynamic];
const all = rulePlans(rules);
let at = 0;
function step(to) {
  at = to;
  [...$('path').children].forEach((b, i) => {
    b.textContent = `${i < at ? '\u2713' : i + 1} ${rules[i].name}`;
    b.setAttribute('aria-pressed', i === at);
  });
  $('rule').textContent = `${at + 1}. ${rules[at].name}: ${rules[at].stage}`;
  all.draw($('rulePlan'), at, at ? undefined : ['', '<b>The plan at the start</b>']);
  $('prev').disabled = !at;
  $('next').disabled = at === rules.length - 1;
}
rules.forEach((_, i) => { el('button', {}, $('path')).onclick = () => step(i); });
$('prev').onclick = () => step(at - 1);
$('next').onclick = () => step(at + 1);
step(0);

/* join order follows the text */
const joins = [
  ['small JOIN big', 'HashJoinExec\n  in memory: small\n  then read: big', null, [], 'The smaller table is already in memory. The rule changes nothing.'],
  ['big JOIN small', 'HashJoinExec\n  in memory: big\n  then read: small', 'HashJoinExec\n  in memory: small\n  then read: big',
    [{kind: 'moved', from: [1, 2], to: [2, 1], was: ['big', 'small'], now: ['small', 'big'], text: 'The rule exchanges the two inputs. The engine now holds 1 row in memory and not 100,000. The result is the same.'}], ''],
  ['big JOIN mid JOIN small', 'HashJoinExec\n  in memory: HashJoinExec\n    in memory: big\n    then read: mid\n  then read: small',
    'HashJoinExec\n  in memory: small\n  then read: HashJoinExec\n    in memory: mid\n    then read: big',
    [{kind: 'moved', from: [4, 1], to: [1, 2], was: ['small', 'HashJoinExec'], now: ['small', 'HashJoinExec'], text: 'In the upper join, <code>small</code> is now in memory, and not the result of the other join.'},
      {kind: 'moved', from: [3, 2], to: [3, 4], was: ['mid', 'big'], now: ['mid', 'big'], text: 'In the lower join, <code>mid</code> is now in memory, because it is smaller than <code>big</code>.'}],
    'The engine still joins <code>big</code> with <code>mid</code> first, because that is the order in the query. Only the inputs inside each join changed.']
];
choices($('joins'), joins.map(j => j[0]), i => {
  const [, before, after, changes, text] = joins[i];
  rulePlans([{plan: before}, {plan: after || before, changes}]).draw($('joinPlan'), 1);
  $('joinText').innerHTML = text;
});
