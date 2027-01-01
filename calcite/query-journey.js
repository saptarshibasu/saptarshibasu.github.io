/* what goes into each stage of a query, and what comes out. Real output, with shorter lines */
const forms = {
  text: ['The text', query],
  tree: ['The tree of the statement', `ORDER BY
  SELECT
    list:     CITY
              SUM(AMOUNT) AS TOTAL
    from:     ORDERS
    where:    AMOUNT > 20
    group by: CITY
  order list: TOTAL DESC`],
  checked: ['The checked statement', `SELECT ORDERS.CITY,
  SUM(ORDERS.AMOUNT) AS TOTAL
FROM SHOP.ORDERS AS ORDERS
WHERE ORDERS.AMOUNT > 20
GROUP BY ORDERS.CITY
ORDER BY TOTAL DESC`],
  first: ['The first plan', `LogicalSort(sort0=[$1], dir0=[DESC])
  LogicalAggregate(group=[{0}], TOTAL=[SUM($1)])
    LogicalProject(CITY=[$1], AMOUNT=[$2])
      LogicalFilter(condition=[>($2, 20)])
        CsvTableScan(fields=[0, 1, 2])`],
  asked: ['The optimized plan', 'not known yet'],
  best: ['The optimized plan', `EnumerableSort(sort0=[$1], dir0=[DESC])
  EnumerableAggregate(group=[{0}], TOTAL=[SUM($1)])
    CsvTableScan(fields=[1, 2],
                 condition=[>($1, 20)])`],
  java: ['The Java code', ['rows = table("ORDERS").project(1, 2)', '// the scan', 'while (rows.moveNext())', '  amount = rows.current()[1]',
    '  if (amount != null && amount > 20)', '    return true', '// the aggregate and the sort', 'scan.groupBy(city, sum).orderBy(total)'].join('\n')],
  rows: ['The result', 'CITY   | TOTAL\nBerlin | 80\nParis  | 75\nRome   | 25']
};
// each step of the figure: name, what goes in, what comes out. Optimize has two: the question and the answer
const stages = [['Parse', 'text', 'tree'], ['Validate', 'tree', 'checked'], ['Convert', 'checked', 'first'],
  ['Optimize', 'first', 'asked'], ['Optimize', 'first', 'best'], ['Generate', 'best', 'java'], ['Run', 'java', 'rows']];
const fig = steps($('figure'), {
  names: ['Next: Validate', 'Next: Convert', 'Next: Optimize', 'Next: a better plan', 'Next: Generate', 'Next: Run'],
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
panes.style.minHeight = '290px';
fig.show(0);
