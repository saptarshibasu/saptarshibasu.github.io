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
  better: ['The optimized plan', logical(cast, 'orders.amount > Int32(20)', ' projection=[city, amount],\n          partial_filters=[orders.amount > Int32(20)]')],
  physical: ['The first physical plan', 'SortExec: [total DESC]\n  ProjectionExec: [city, total]\n    AggregateExec: mode=FinalPartitioned\n      AggregateExec: mode=Partial\n        FilterExec: amount > 20\n          DataSourceExec: orders.parquet'],
  final: ['The final physical plan', 'SortPreservingMergeExec: [total DESC]\n  ProjectionExec: [city, total]\n    SortExec: [sum(amount) DESC], preserve_partitioning=true\n      AggregateExec: mode=FinalPartitioned\n        RepartitionExec: Hash([city], 4)\n          AggregateExec: mode=Partial\n            FilterExec: amount > 20\n              RepartitionExec: RoundRobinBatch(4)\n                DataSourceExec: orders.parquet, predicate=amount > 20'],
  rows: ['The result', 'city    total\nBerlin  80\nParis   75\nRome    25']
};
// each step of the figure: name, what goes in, what comes out. Optimize has two: the question and the answer
const stages = [['Parse', 'text', 'tree'], ['Bind', 'tree', 'bound'], ['Analyze', 'bound', 'typed'], ['Optimize', 'typed', 'asked'],
  ['Optimize', 'typed', 'better'], ['Plan', 'better', 'physical'], ['Improve', 'physical', 'final'], ['Run', 'final', 'rows']];
const fig = steps($('figure'), {
  names: ['Next: Bind', 'Next: Analyze', 'Next: Optimize', 'Show me', 'Next: Plan', 'Next: Improve', 'Next: Run'],
  guess: {
    at: 3,
    answers: [
      ['After the sum', '<b>No.</b> A sum no longer shows its single orders. The filter must test each order before the sum.'],
      ['Nowhere, it is in the best place', '<b>No.</b> The filter must stay there, but the scan can use it too. It can then skip a part of the file that has no order above 20.'],
      ['In the scan', '<b>✓ Yes.</b> The scan can then skip a part of the file that has no order above 20.']
    ],
    shown: 'The filter helps in the scan. The scan can then skip a part of the file that has no order above 20.'
  },
  draw: i => {
    [...jump.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === stages[i][0]));
    panes.innerHTML = '';
    stages[i].slice(1).forEach((form, side) => {
      const pane = el('div', {}, panes);
      el('p', {className: 'label', innerHTML: `<b>${side ? 'Out' : 'In'}:</b> ${forms[form][0]}`}, pane);
      el('pre', {textContent: forms[form][1]}, pane);
    });
  }
});
const jump = el('div', {className: 'jump'}, fig.picture);
stages.forEach(([name], i) => { if (i !== 4) el('button', {textContent: name}, jump).onclick = () => fig.show(i); });
const panes = el('div', {className: 'panes'}, fig.picture);
panes.style.minHeight = '330px';
fig.show(0);

ask($('check1'), [
  ['Parse', 'The parser does not check names. For the parser, <code>citty</code> is a correct name.'],
  ['Bind', 'The planner checks each name. The error is <code>No field named citty. Did you mean \'orders.city\'?</code>', true],
  ['Run', 'The query does not get that far. The planner finds the error before a plan exists.']
]);
ask($('check2'), [
  ['Eight', 'The call stops after the Bind step. The engine reads rows only when the program asks for the results.'],
  ['None', 'The call stops after the Bind step. The other steps run when the program asks for the results.', true]
]);
