/* The plans of SELECT city FROM orders WHERE amount > 20. The steps and costs are those that Calcite printed
   (examples/query-planning.out.txt), with short conditions. rulePlans in lesson.js explains the fields */
const engine = 'EnumerableProject(CITY)\n  EnumerableFilter(AMOUNT > 20)\n    CsvTableScan(CITY, AMOUNT)';
const plans = rulePlans([
  {
    plan: 'LogicalProject(CITY)\n  LogicalFilter(AMOUNT > 20)\n    LogicalProject(CITY, AMOUNT)\n      CsvTableScan(ORDER_ID, CITY, AMOUNT)',
    changes: [
      {kind: 'problem', to: [3], now: 'ORDER_ID', text: 'No other step uses this column, but the scan makes a value of it for each row.'},
      {kind: 'problem', to: [0, 1, 2], now: 'Logical', text: 'These steps say what to do, but not which code does it. So Calcite cannot run them.'}
    ]
  },
  {
    plan: 'LogicalProject(CITY)\n  LogicalFilter(AMOUNT > 20)\n    CsvTableScan(CITY, AMOUNT)',
    changes: [
      {kind: 'removed', from: [2], text: 'This step only selected two columns. The scan can do this itself.'},
      {kind: 'changed', from: [3], to: [2], was: 'ORDER_ID, CITY, AMOUNT', now: 'CITY, AMOUNT', text: 'The scan now gives only the columns that the steps above it use.'}
    ]
  },
  {
    plan: engine,
    changes: [{kind: 'changed', from: [0, 1], to: [0, 1], was: 'Logical', now: 'Enumerable',
      text: 'The engine of Calcite has code for a project and for a filter. The work of each step stays the same, and now Calcite can run it.'}]
  },
  {plan: engine},
  {
    plan: 'EnumerableCalc(CITY, condition: AMOUNT > 20)\n  CsvTableScan(CITY, AMOUNT)',
    changes: [{kind: 'changed', from: [0, 1], to: [0], was: ['EnumerableProject', 'EnumerableFilter'], now: 'EnumerableCalc',
      text: 'One step replaces two. It tests a row and makes the result in the same loop.'}]
  }
]);

/* the groups: title, then the plans: text, cost in rows, 1 if it is in the chosen plan */
const groups = [
  ['City of the orders above 20', [['LogicalProject'], ['EnumerableProject', 180, 1]]],
  ['City and amount, above 20', [['LogicalFilter'], ['EnumerableFilter', 130, 1]]],
  ['City and amount', [['LogicalProject'], ['EnumerableProject', 200], ['CsvTableScan of 2 columns', 80, 1]]],
  ['All orders', [['CsvTableScan of 3 columns', 100]]]
];
function costs(box) {
  box.innerHTML = '';
  groups.forEach(([title, list]) => {
    el('p', {className: 'label', innerHTML: `<b>${title}</b>`}, box);
    const cells = el('div', {className: 'cells'}, box);
    list.forEach(([text, cost, best]) =>
      el('div', {className: 'cell' + (best ? ' on' : ''), textContent: `${text}: ${cost || 'no cost'}`}, cells));
  });
}

const fig = steps($('figure'), {
  names: ['Next: the scan', 'Next: the engine', 'Next: the costs', 'Next: one step less'],
  draw: i => i === 3 ? costs(box) : plans.draw(box, i, i ? undefined : ['', '<b>The first plan</b>'])
});
const box = el('div', {}, fig.picture);
fig.show(0);
