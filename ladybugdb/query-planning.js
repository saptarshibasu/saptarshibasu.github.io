/* rewrite rules, in the order in which they run */
const rules = [
  ['1. Remove a join that adds nothing', 'RETURN e.since\n  JOIN on b\n    EXTEND a -> b\n      SCAN a\n    SCAN b', 'RETURN e.since\n  EXTEND a -> b\n    SCAN a',
    'The query does not use b, so the engine does not have to read its table.'],
  ['2. Answer a count from metadata', 'COUNT(*)\n  EXTEND a -> b\n    SCAN a', 'COUNT FROM TABLE Follows',
    'The engine knows the number of relationships and does not have to read them.'],
  ['3. Move filters down', 'FILTER p.id = 7\n  EXTEND p -> q\n    SCAN p', 'EXTEND p -> q\n  INDEX LOOKUP p.id = 7',
    'Filter as early as possible. This rule also chooses an index for the filter and skips partitions. It lets a scan use the smallest and largest value of each segment.'],
  ['4. Read only the necessary columns', 'RETURN p.name\n  SCAN p (all properties)', 'RETURN p.name\n  SCAN p (name)',
    'The engine does not read columns that no step uses. It also does not copy them into hash tables.'],
  ['5. Move LIMIT down', 'LIMIT 10\n  RETURN p.name\n    SCAN p', 'LIMIT 10\n  RETURN p.name\n    SCAN p (stop early)',
    'The steps below learn how many rows are sufficient, if this is safe.'],
  ['6. Send node IDs to the other side of a join', 'JOIN on b\n  EXTEND a -> b\n  FILTER b.age > 60\n    SCAN b', 'JOIN on b\n  EXTEND a -> b (only marked b)\n  MARK the b that were found\n    FILTER b.age > 60\n      SCAN b',
    'One side runs first and marks its nodes in a semi-mask. The other side can then skip the nodes without a mark.'],
  ['7. Sort and limit together', 'LIMIT 10\n  ORDER BY p.age\n    SCAN p', 'TOP 10 BY p.age\n  SCAN p',
    'The engine keeps only the best 10 rows in memory, so it does not have to sort all rows. If the query returns other columns, the engine can read them later, only for these rows.'],
  ['8. Decide where to flatten', 'COUNT(*) per a\n  EXTEND a -> b\n    SCAN a', 'COUNT(*) per a\n  EXTEND a -> b (neighbors stay a list)\n    SCAN a',
    'The rules before this one work on a plan without factorization. This rule adds factorization again. It flattens a list only where a step needs single rows.']
];
choices($('rule'), rules.map(r => r[0]), i => {
  $('ruleA').textContent = rules[i][1];
  $('ruleB').textContent = rules[i][2];
  $('ruleText').textContent = rules[i][3];
});
