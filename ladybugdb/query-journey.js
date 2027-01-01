/* what goes into each step of a query, and what comes out */
const text = "MATCH (a:Person)-[:Follows]->(b:Person)\nWHERE a.name = 'Alice'\nRETURN b.name;";
const logical = "PROJECTION b.name\n  LOOKUP b by internal ID\n    FLATTEN\n      EXTEND a->b\n        FILTER a.name = 'Alice'\n          SCAN a";
// for this query the optimizer changes nothing, so its step shows a query that it does change
const count = 'MATCH ()-[e:Follows]->() RETURN count(*);';
const changes = [{kind: 'changed', from: [1, 2, 3, 4, 5, 6], to: [1],
  text: 'One operation replaces six. The engine knows how many relationships the table has, so it does not read them.'}];
const forms = {
  text: ['The text', text],
  parts: ['The parts of the query', "Statement: QUERY\n  MATCH pattern\n    (a:Person)-[:Follows]->(b:Person)\n  WHERE a.name = 'Alice'\n  RETURN b.name"],
  reads: ['The type of the query', 'read-only: true'],
  bound: ['The names with their meaning', 'a, b           -> node table Person\n[..]           -> rel table Follows\na.name, b.name -> STRING'],
  logical: ['The logical plan', logical],
  countPlan: ['The plan of another query', 'PROJECTION count\n  AGGREGATE count\n    PROJECTION\n      HASH_JOIN\n        EXTEND b->a\n          SCAN b\n        SCAN a'],
  countBetter: ['Its optimized plan', 'PROJECTION count\n  COUNT_REL_TABLE Follows'],
  better: ['The optimized plan of the first query', logical],
  physical: ['The physical plan', 'ResultCollector\n  Projection\n    QueryPrimaryKeyLookup\n      Flatten\n        ScanRelTable\n          Filter\n            ScanNodeTable'],
  rows: ['The result', 'b.name\n------\nBob\nCarol\nDan']
};
// each step: name, what it gets, what it makes
const stages = [['Parse', 'text', 'parts'], ['Analyze', 'parts', 'reads'], ['Bind', 'parts', 'bound'], ['Plan', 'bound', 'logical'],
  ['Optimize', 'countPlan', 'countBetter'], ['Map', 'better', 'physical'], ['Execute', 'physical', 'rows']];
const fig = steps($('figure'), {
  names: stages.slice(1).map(([name]) => 'Next: ' + name),
  draw: i => {
    [...jump.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    panes.innerHTML = '';
    const [, from, to] = stages[i], label = (side, form) => `<b>${side}:</b> ${forms[form][0]}`;
    if (to === 'countBetter') {
      rulePlans([{plan: forms[from][1]}, {plan: forms[to][1], changes}]).draw(panes, 1, [label('In', from), label('Out', to)]);
      panes.prepend(el('pre', {textContent: count}));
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
stages.forEach(([name], i) => { el('button', {textContent: `${i + 1} ${name}`}, jump).onclick = () => fig.show(i); });
const panes = el('div', {}, fig.picture);
fig.show(0);

