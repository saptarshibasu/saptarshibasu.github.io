/* what goes into each step of a query, and what comes out. Real plans, with shorter lines */
const logical = (sum, filter, scan) => `Sort: total DESC NULLS FIRST
  Projection: orders.city, sum(orders.amount) AS total
    Aggregate: groupBy=[orders.city], aggr=[sum(${sum})]
      Filter: ${filter}
        TableScan: orders${scan || ''}`;
const cast = 'CAST(orders.amount AS Int64)';
const forms = {
  text: ['The text', query],
  tree: ['The parts of the query', 'Query\n  body: Select\n    projection: city, sum(amount) AS total\n    from: orders\n    selection: amount > 20\n    group_by: city\n  order_by: total DESC'],
  bound: ['The logical plan', logical('orders.amount', 'orders.amount > Int64(20)')],
  typed: ['The plan with equal types', logical(cast, `${cast} > Int64(20)`)],
  asked: ['The optimized plan', '?'],
  better: ['The optimized plan', logical(cast, 'orders.amount > Int32(20)', ' projection=[city, amount], partial_filters=[orders.amount > Int32(20)]')],
  physical: ['The first physical plan', 'SortExec: [total DESC]\n  ProjectionExec: [city, total]\n    AggregateExec: mode=FinalPartitioned\n      AggregateExec: mode=Partial\n        FilterExec: amount > 20\n          DataSourceExec: orders.parquet'],
  final: ['The final physical plan', 'SortPreservingMergeExec: [total DESC]\n  ProjectionExec: [city, total]\n    SortExec: [sum(amount) DESC], preserve_partitioning=true\n      AggregateExec: mode=FinalPartitioned\n        RepartitionExec: Hash([city], 4)\n          AggregateExec: mode=Partial\n            FilterExec: amount > 20\n              RepartitionExec: RoundRobinBatch(4)\n                DataSourceExec: orders.parquet, predicate=amount > 20'],
  rows: ['The result', 'city    total\nBerlin  80\nParis   75\nRome    25']
};
// what changed in a step that gets a plan and returns a plan. rulePlans in lesson.js explains the fields
const changes = {
  typed: [
    {kind: 'changed', from: [3], to: [3], was: 'orders.amount', now: cast, text: 'A comparison needs the same type on both sides, and 20 has 64 bits. So each amount becomes a 64-bit number.'},
    {kind: 'changed', from: [2], to: [2], was: 'orders.amount', now: cast, text: 'The function <code>sum</code> adds whole numbers as 64-bit numbers.'}
  ],
  better: [
    {kind: 'changed', from: [3], to: [3], was: [cast, 'Int64(20)'], now: ['orders.amount', 'Int32(20)'], text: 'The type of the constant changes, once. So no amount needs a conversion for this test.'},
    {kind: 'changed', from: [4], to: [4], now: 'projection=[city, amount]', text: 'The scan reads two columns. No line above uses <code>order_id</code>.'},
    {kind: 'changed', from: [4], to: [4], now: 'partial_filters=[orders.amount > Int32(20)]', text: 'The scan gets a copy of the filter, to skip parts of the file.'}
  ],
  final: [
    {kind: 'new', to: [7], text: 'Divides the rows into 4 <a href="partitioning.html">partitions</a>, so that 4 threads can work.'},
    {kind: 'new', to: [4], text: 'Sends all rows of one city to the same partition, so that one thread can complete its sum.'},
    {kind: 'moved', from: [0], to: [2], now: 'preserve_partitioning=true', text: 'Each thread sorts its own partition. Below the projection, the sum does not have the name <code>total</code> yet.'},
    {kind: 'new', to: [0], text: 'Merges the 4 sorted partitions into one sorted result.'},
    {kind: 'changed', from: [5], to: [8], now: 'predicate=amount > 20', text: 'The scan gets the filter, to skip parts of the file.'}
  ]
};
// each step of the figure: name, what goes in, what comes out. Optimize has two: the question and the answer
const stages = [['Parse', 'text', 'tree'], ['Bind', 'tree', 'bound'], ['Analyze', 'bound', 'typed'], ['Optimize', 'typed', 'asked'],
  ['Optimize', 'typed', 'better'], ['Plan', 'better', 'physical'], ['Improve', 'physical', 'final'], ['Run', 'final', 'rows']];
const fig = steps($('figure'), {
  names: ['Next: Bind', 'Next: Analyze', 'Next: Optimize', 'Next: a better plan', 'Next: Plan', 'Next: Improve', 'Next: Run'],
  draw: i => {
    [...jump.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === stages[i][0]));
    panes.innerHTML = '';
    const [, from, to] = stages[i], label = (side, form) => `<b>${side}:</b> ${forms[form][0]}`;
    if (changes[to]) {
      rulePlans([{plan: forms[from][1]}, {plan: forms[to][1], changes: changes[to]}]).draw(panes, 1, [label('In', from), label('Out', to)]);
      return;
    }
    const pair = el('div', {className: 'panes'}, panes);
    [['In', from], ['Out', to]].forEach(([side, form]) => {
      const pane = el('div', {}, pair);
      el('p', {className: 'label', innerHTML: label(side, form)}, pane);
      el('pre', {textContent: forms[form][1]}, pane);
    });
  }
});
const jump = el('div', {className: 'jump'}, fig.picture);
stages.forEach(([name], i) => { if (i !== 4) el('button', {textContent: name}, jump).onclick = () => fig.show(i); });
const panes = el('div', {}, fig.picture);
fig.show(0);

