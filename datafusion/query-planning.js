/* plan after each rule, from EXPLAIN VERBOSE */
const rules = [
  ['Start: the plan as written', 'Names are resolved.',
    'Projection: city\n  Filter: amount > 10 + 10 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Analyzer: type_coercion', 'amount is Int32 and the constants are Int64, so a cast is added.',
    'Projection: city\n  Filter: CAST(amount AS Int64) > 10 + 10 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Logical: simplify_expressions', 'Constants are computed once, and the cast moves to the constant.',
    'Projection: city\n  Filter: amount > 20 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Logical: decorrelate_predicate_subquery', 'The IN subquery becomes a semi join: keep a row if it has a match. The next rule finds that the join has an equal key.',
    'Projection: city\n  Filter: amount > 20\n    LeftSemi Join: city = name\n      Projection: order_id, city, amount\n        TableScan: orders\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities'],
  ['Logical: push_down_filter', 'The filter moves below the join, next to the table. The scan learns of it too.',
    'Projection: city\n  LeftSemi Join: city = name\n    Projection: order_id, city, amount\n      Filter: amount > 20\n        TableScan: orders, partial_filters=[amount > 20]\n    Projection: name\n      Filter: country = "DE"\n        TableScan: cities'],
  ['Logical: optimize_projections', 'Columns that nobody needs are dropped. order_id is never read.',
    'LeftSemi Join: city = name\n  Projection: city\n    Filter: amount > 20\n      TableScan: orders projection=[city, amount], partial_filters=[amount > 20]\n  Projection: name\n    Filter: country = "DE"\n      TableScan: cities projection=[name, country]'],
  ['Physical planner', 'Each step gets an algorithm. The upper input of the hash join is the one kept in memory.',
    'HashJoinExec: mode=CollectLeft, join_type=LeftSemi, on=[(city, name)]\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory'],
  ['Physical: join_selection', 'An estimated 1 row of cities against 6 rows of orders: the sides are swapped, and LeftSemi becomes RightSemi.',
    'HashJoinExec: mode=CollectLeft, join_type=RightSemi, on=[(name, city)]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]'],
  ['Physical: FilterPushdown, ProjectionPushdown', 'The Parquet reader gets a test for skipping row groups, and the projections join the filters.',
    'HashJoinExec: mode=CollectLeft, join_type=RightSemi, on=[(name, city)]\n  FilterExec: country = DE, projection=[name]\n    DataSourceExec: cities, in memory\n  FilterExec: amount > 20, projection=[city]\n    DataSourceExec: orders.parquet, projection=[city, amount],\n      pruning_predicate=amount_null_count != row_count AND amount_max > 20']
];
let at = 0;
function step(d) {
  at += d;
  $('rule').textContent = rules[at][0];
  $('ruleText').textContent = rules[at][1];
  $('rulePlan').textContent = rules[at][2];
  $('ruleNo').textContent = `${at + 1} of ${rules.length}`;
  $('prev').disabled = !at;
  $('next').disabled = at === rules.length - 1;
}
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
step(0);

/* join order follows the text */
const joins = [
  ['small JOIN big', 'HashJoinExec\n  small      kept in memory\n  big', 'The smaller table is already first. Nothing to do.'],
  ['big JOIN small', 'HashJoinExec\n  small      kept in memory\n  big', 'The two sides are swapped. The result is the same.'],
  ['big JOIN mid JOIN small', 'HashJoinExec\n  small      kept in memory\n  HashJoinExec\n    mid      kept in memory\n    big', 'big is still joined with mid first, because that is the written order. Only the sides inside each join changed.']
];
choices($('joins'), joins.map(j => j[0]), i => {
  $('joinPlan').textContent = joins[i][1];
  $('joinText').textContent = joins[i][2];
});
