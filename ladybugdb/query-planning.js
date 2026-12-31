/* rewrite rules, in the order in which they run */
const rules = [
  ['1. Drop a join that adds nothing', 'RETURN e.since\n  JOIN on b\n    EXTEND a -> b\n      SCAN a\n    SCAN b', 'RETURN e.since\n  EXTEND a -> b\n    SCAN a',
    'The query uses nothing of b, so its table does not have to be read.'],
  ['2. Answer a count from metadata', 'COUNT(*)\n  EXTEND a -> b\n    SCAN a', 'COUNT FROM TABLE Follows',
    'The number of relationships is known without reading them.'],
  ['3. Push filters down', 'FILTER p.id = 7\n  EXTEND p -> q\n    SCAN p', 'EXTEND p -> q\n  INDEX LOOKUP p.id = 7',
    'Filter as early as possible. This rule also picks an index for the filter, skips partitions, and lets a scan use the smallest and largest value of each segment.'],
  ['4. Read only the columns needed', 'RETURN p.name\n  SCAN p (all properties)', 'RETURN p.name\n  SCAN p (name)',
    'Columns that nothing uses are not read, and not copied into hash tables.'],
  ['5. Push LIMIT down', 'LIMIT 10\n  RETURN p.name\n    SCAN p', 'LIMIT 10\n  RETURN p.name\n    SCAN p (stop early)',
    'Steps below learn how many rows are enough, where that is safe.'],
  ['6. Pass node IDs to the other side of a join', 'JOIN on b\n  EXTEND a -> b\n  FILTER b.age > 60\n    SCAN b', 'JOIN on b\n  EXTEND a -> b (only marked b)\n  MARK the b that were found\n    FILTER b.age > 60\n      SCAN b',
    'One side runs first and marks its nodes in a semi-mask. The other side skips everything that is not marked.'],
  ['7. Sort and limit together', 'LIMIT 10\n  ORDER BY p.age\n    SCAN p', 'TOP 10 BY p.age\n  SCAN p',
    'Only the best 10 rows are kept in memory, so not everything has to be sorted.'],
  ['8. Decide where to flatten', 'COUNT(*) per a\n  EXTEND a -> b\n    SCAN a', 'COUNT(*) per a\n  EXTEND a -> b (neighbors stay a list)\n    SCAN a',
    'Rules before this one work on a plan without factorization. This one puts it back, and unpacks a list only where a step needs single rows.']
];
choices($('rule'), rules.map(r => r[0]), i => {
  $('ruleA').textContent = rules[i][1];
  $('ruleB').textContent = rules[i][2];
  $('ruleText').textContent = rules[i][3];
});
