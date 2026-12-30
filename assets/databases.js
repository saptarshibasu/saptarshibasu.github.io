// Every database on the site. Add one entry per database; see README.md.
// summary is shown only when the description cannot be read from GitHub.
// The standard topics, in order. Every database uses these file names, so readers can
// compare databases and the switcher can stay on the same topic.
const TOPICS = [
  ['index.html', 'Overview'],
  ['query-journey.html', 'Query journey'],
  ['source-map.html', 'Source map'],
  ['core-ideas.html', 'Core ideas'],
  ['storage.html', 'Storage'],
  ['transactions.html', 'Transactions'],
  ['query-planning.html', 'Query planning'],
  ['indexes.html', 'Indexes'],
  ['contribute.html', 'Contribute']
];

const DATABASES = [
  {
    id: 'ladybugdb',
    name: 'LadybugDB',
    repo: 'LadybugDB/ladybug', // owner/name on GitHub
    summary: 'Embedded property graph database queried with Cypher: query pipeline, storage, transactions, joins and indexes.',
    version: '0.25.0',
    source: 'https://github.com/LadybugDB/ladybug/tree/6dacef83c43dff8629d173f2462b7735c863b729',
    // standard topics, plus this database's own page after Transactions
    pages: [...TOPICS.slice(0, 6), ['recursive-queries.html', 'Recursive queries'], ...TOPICS.slice(6)]
  }
];
