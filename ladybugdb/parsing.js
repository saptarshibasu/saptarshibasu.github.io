/* one query after each step. Each entry: the name of the result, and the result */
const text = 'MATCH (p:Person)\nWHERE p.age + 0 > 30\nRETURN p.name';
const forms = [
  ['Nothing yet', ''],
  ['A syntax tree', 'MATCH\n  pattern: (p:Person)\n  WHERE: > ( + (p.age, 0), 30 )\nRETURN: p.name'],
  ['Objects of the database', 'statement: query\n  match clause   pattern p, label "Person"\n  expression     GREATER_THAN\n  return clause  "p.name"'],
  ['Names with a meaning and a type', 'p        node, table Person\np.age    property, INT64\n30       literal,  INT64\nWHERE    p.age > 30        BOOL\np.name   property, STRING'],
  ['The checked query', 'tables that p can be:       Person\ntypes still undecided:      none']
];
const fig = steps($('figure'), {
  names: ['Next: Parse', 'Show me', 'Next: Bind', 'Next: Rewrite'],
  guess: {
    at: 1,
    answers: [
      ['The table Person exists', '<b>No.</b> The parser does not know which tables exist. The binder finds the table later.'],
      ['The order of the words is correct', '<b>✓ Yes.</b> The parser checks only the form. It does not check the names.'],
      ['The query has no errors', '<b>No.</b> The form is correct, but a name or a type can still be wrong.']
    ],
    shown: 'Only that the order of the words is correct. The parser does not check the names.'
  },
  draw: i => {
    name.innerHTML = `<b>Result:</b> ${forms[i][0]}`;
    out.textContent = forms[i][1] || ' ';
  }
});
const panes = el('div', {className: 'panes'}, fig.picture), left = el('div', {}, panes), right = el('div', {}, panes);
el('p', {className: 'label', innerHTML: '<b>The text of the query</b>'}, left);
el('pre', {textContent: text}, left);
const name = el('p', {className: 'label'}, right), out = el('pre', {}, right);
fig.picture.style.minHeight = '165px';
fig.show(0);

ask($('check1'), [
  ['The parser', 'No rule of the language has this word at this position. The parser stops there.', true],
  ['The binder', 'The query does not get that far. The binder works only on a text with a correct form.'],
  ['The planner', 'The planner gets only checked queries.']
]);
ask($('check2'), [
  ['The second database has no table with that name', 'The binder searches the catalog of the database, and each database has its own tables.', true],
  ['The second database has other rules for the language', 'The rules are a part of LadybugDB. They do not depend on the data.'],
  ['The form of the text is wrong', 'Then the parser reports the error, in both databases.']
]);

/* errors */
const errors = [
  ['MATCH (p:Person) WHERE p.age > 30', 'Parser: the form is wrong. A query that only reads must end with RETURN. The offset is the end of the text, where the parser expected more.', 'Invalid input <MATCH (p:Person) WHERE p.age > 30>: expected rule oC_SingleQuery (line: 1, offset: 33)'],
  ['MATCH (p:Persn) RETURN p', 'Binder: the form is correct, but the catalog has no such table.', 'Table Persn does not exist.'],
  ['MATCH (p:Person) RETURN p.agee', 'Binder: the table exists, the property does not.', 'Cannot find property agee for p.'],
  ['MATCH (p:Person) RETURN q.name', 'Binder: the scope has no variable q.', 'Variable q is not in scope.']
];
choices($('err'), errors.map(e => e[0]), i => {
  $('errText').textContent = errors[i][1];
  $('errMsg').textContent = errors[i][2];
});
