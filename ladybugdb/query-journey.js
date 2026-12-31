/* what goes into each step of a query, and what comes out */
const text = "MATCH (a:Person)-[:Follows]->(b:Person)\nWHERE a.name = 'Alice'\nRETURN b.name;";
const logical = "PROJECTION b.name\n  LOOKUP b by internal ID\n    FLATTEN\n      EXTEND a->b\n        FILTER a.name = 'Alice'\n          SCAN a";
const forms = {
  text: ['The text', text],
  parts: ['The parts of the query', "Statement: QUERY\n  MATCH pattern\n    (a:Person)-[:Follows]->(b:Person)\n  WHERE a.name = 'Alice'\n  RETURN b.name"],
  reads: ['The type of the query', 'read-only: true'],
  bound: ['The names with their meaning', 'a, b           -> node table Person\n[..]           -> rel table Follows\na.name, b.name -> STRING'],
  logical: ['The logical plan', logical],
  better: ['The optimized plan', logical],
  physical: ['The physical plan', 'ResultCollector\n  Projection\n    QueryPrimaryKeyLookup\n      Flatten\n        ScanRelTable\n          Filter\n            ScanNodeTable'],
  rows: ['The result', 'b.name\n------\nBob\nCarol\nDan']
};
// each step: name, what it gets, what it makes
const stages = [['Parse', 'text', 'parts'], ['Analyze', 'parts', 'reads'], ['Bind', 'parts', 'bound'], ['Plan', 'bound', 'logical'],
  ['Optimize', 'logical', 'better'], ['Map', 'better', 'physical'], ['Execute', 'physical', 'rows']];
const fig = steps($('figure'), {
  names: stages.slice(1).map(([name]) => 'Next: ' + name),
  draw: i => {
    [...jump.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    panes.innerHTML = '';
    stages[i].slice(1).forEach((form, side) => {
      const pane = el('div', {}, panes);
      el('p', {className: 'label', innerHTML: `<b>${side ? 'Out' : 'In'}:</b> ${forms[form][0]}`}, pane);
      el('pre', {textContent: forms[form][1]}, pane);
    });
  }
});
const jump = el('div', {className: 'jump'}, fig.picture);
stages.forEach(([name], i) => { el('button', {textContent: `${i + 1} ${name}`}, jump).onclick = () => fig.show(i); });
const panes = el('div', {className: 'panes'}, fig.picture);
panes.style.minHeight = '230px';
fig.show(0);

ask($('check1'), [
  ['Parse', 'The parser does not check names. For the parser, <code>Persn</code> is a correct name.'],
  ['Bind', 'The binder searches the catalog for each name. It does not find <code>Persn</code>.', true],
  ['Execute', 'The query does not get that far. The binder finds the error before a plan exists.']
]);
ask($('check2'), [
  ['Map', 'The statement can use its stored physical plan again.', true],
  ['Execute', 'The engine must run the plan each time, because the data can be different.']
]);
