/* plan after each rule, from EXPLAIN VERBOSE */
const rules = [
  ['Start: the plan as written', 'The planner has found all names.',
    'Projection: city\n  Filter: amount > 10 + 10 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Analyzer: type_coercion', 'amount is Int32 and the constants are Int64, so the rule adds a cast.',
    'Projection: city\n  Filter: CAST(amount AS Int64) > 10 + 10 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Logical: simplify_expressions', 'The rule computes the constants once, and moves the cast to the constant.',
    'Projection: city\n  Filter: amount > 20 AND city IN (subquery)\n    Subquery:\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities\n    Projection: order_id, city, amount\n      TableScan: orders'],
  ['Logical: decorrelate_predicate_subquery', 'The IN subquery becomes a semi join, which keeps a row if it has a match. The next rule finds that the join has an equal key.',
    'Projection: city\n  Filter: amount > 20\n    LeftSemi Join: city = name\n      Projection: order_id, city, amount\n        TableScan: orders\n      Projection: name\n        Filter: country = "DE"\n          TableScan: cities'],
  ['Logical: push_down_filter', 'The filter moves below the join, next to the table. The scan gets a copy of it.',
    'Projection: city\n  LeftSemi Join: city = name\n    Projection: order_id, city, amount\n      Filter: amount > 20\n        TableScan: orders, partial_filters=[amount > 20]\n    Projection: name\n      Filter: country = "DE"\n        TableScan: cities'],
  ['Logical: optimize_projections', 'The rule removes columns that no operator needs. The scan does not read order_id.',
    'LeftSemi Join: city = name\n  Projection: city\n    Filter: amount > 20\n      TableScan: orders projection=[city, amount], partial_filters=[amount > 20]\n  Projection: name\n    Filter: country = "DE"\n      TableScan: cities projection=[name, country]'],
  ['Physical planner', 'Each step gets an algorithm. A hash join holds its upper input in memory.',
    'HashJoinExec: mode=CollectLeft, join_type=LeftSemi, on=[(city, name)]\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory'],
  ['Physical: join_selection', 'The planner estimates 1 row of cities and 6 rows of orders. The rule exchanges the two sides, so LeftSemi becomes RightSemi.',
    'HashJoinExec: mode=CollectLeft, join_type=RightSemi, on=[(name, city)]\n  ProjectionExec: name\n    FilterExec: country = DE\n      DataSourceExec: cities, in memory\n  ProjectionExec: city\n    FilterExec: amount > 20\n      DataSourceExec: orders.parquet, projection=[city, amount]'],
  ['Physical: FilterPushdown, ProjectionPushdown', 'The Parquet reader gets a test that lets it skip row groups. Each projection becomes a part of the filter below it.',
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

/* the figure: some of the plans above. The numbers are the lines that the rule changed */
const moments = [[0, []], [2, [1]], [3, [1, 2]], [4, [3, 4]], [4, []], [5, [1, 3, 6]]];
const fig = steps($('figure'), {
  names: ['Next: the constant', 'Next: the subquery', 'Next: the filter', 'Next: the columns', 'Show me'],
  guess: {
    at: 4,
    answers: [
      ['All three, because of SELECT *', '<b>No.</b> The outer query uses only some of the columns. No operator needs <code>order_id</code>.'],
      ['city and amount', '<b>✓ Yes.</b> The result and the join need <code>city</code>, and the filter needs <code>amount</code>.'],
      ['Only city', '<b>No.</b> The result has only <code>city</code>, but the filter must test <code>amount</code>.']
    ],
    shown: '<code>city</code> and <code>amount</code>. The result and the join need <code>city</code>, and the filter needs <code>amount</code>.'
  },
  draw: i => {
    const [n, changed] = moments[i];
    planLabel.innerHTML = '<b>The logical plan</b>' + (changed.length ? '. Bold lines are new, changed or moved.' : '');
    planText.innerHTML = '';
    rules[n][2].split('\n').forEach((line, k) => {
      el(changed.includes(k) ? 'b' : 'span', {textContent: line + '\n'}, planText);
    });
  }
});
const pane = el('div', {}, el('div', {className: 'panes'}, fig.picture));
const planLabel = el('p', {className: 'label'}, pane), planText = el('pre', {}, pane);
fig.picture.style.minHeight = '236px';
fig.show(0);

ask($('check1'), [
  ['It computes the cost of both plans', 'A plan has no cost number, and the optimizer does not compare two plans.'],
  ['A rule always moves it, if the result stays the same', 'The optimizer does not compare the old plan with the new one. It applies the rule.', true],
  ['It runs both plans on a few rows', 'The optimizer does not run a plan. The rules change the plan before the query reads the table.']
]);
ask($('check2'), [
  ['big with mid', 'The engine keeps the order of the query. It decides only which side of each join it holds in memory.', true],
  ['mid with small, because they are smaller', 'The engine does not search for a better order. It joins <code>big</code> with <code>mid</code> first, as you wrote.']
]);

/* join order follows the text */
const joins = [
  ['small JOIN big', 'HashJoinExec\n  small      kept in memory\n  big', 'The smaller table is already first. The rule changes nothing.'],
  ['big JOIN small', 'HashJoinExec\n  small      kept in memory\n  big', 'The rule exchanges the two sides. The result is the same.'],
  ['big JOIN mid JOIN small', 'HashJoinExec\n  small      kept in memory\n  HashJoinExec\n    mid      kept in memory\n    big', 'The engine still joins big with mid first, because that is the order in the query. Only the sides inside each join changed.']
];
choices($('joins'), joins.map(j => j[0]), i => {
  $('joinPlan').textContent = joins[i][1];
  $('joinText').textContent = joins[i][2];
});
