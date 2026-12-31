// The groups of topics, in reading order: [name, what the group is about].
const GROUPS = [
  ['Start', 'What this database is'],
  ['Process and memory', 'What runs, who connects, and how memory is shared'],
  ['Storage', 'How data is laid out on disk and found again'],
  ['Transactions', 'How changes stay correct with many users and after a crash'],
  ['Queries', 'How query text becomes rows'],
  ['Extend', 'How outside data and new features plug in'],
  ['Distribution', 'How data and work are split and copied'],
  ['Code', 'Where things are, and how to change them']
];

// The standard topics: [file, title, group, what it answers]. Every database uses these file
// names, so readers can compare databases and the switcher can stay on the same topic.
const TOPICS = [
  ['index.html', 'Overview', 'Start', 'Key facts, the data model and a map of the parts'],
  ['core-ideas.html', 'Core ideas', 'Start', 'The few ideas that set it apart'],
  ['clients.html', 'Clients and sessions', 'Process and memory', 'How do applications connect and get results?'],
  ['processes.html', 'Processes and threads', 'Process and memory', 'What runs, and what works in the background?'],
  ['memory.html', 'Memory and buffers', 'Process and memory', 'What is kept in memory, and what if it runs out?'],
  ['storage.html', 'Files and pages', 'Storage', 'Which files exist, and what is inside them?'],
  ['catalog.html', 'Catalog and types', 'Storage', 'How does it know its tables, columns and types?'],
  ['indexes.html', 'Indexes', 'Storage', 'How is a row found without scanning everything?'],
  ['writes.html', 'Writes and maintenance', 'Storage', 'How does a change reach disk, and who cleans up?'],
  ['transactions.html', 'Transactions and concurrency', 'Transactions', 'Who sees which change, and when?'],
  ['recovery.html', 'Logging and recovery', 'Transactions', 'What survives a crash, and how?'],
  ['query-journey.html', 'Query journey', 'Queries', 'What are the steps of one query?'],
  ['parsing.html', 'Parsing and binding', 'Queries', 'How is query text understood and checked?'],
  ['query-planning.html', 'Planning and optimization', 'Queries', 'How is the cheapest plan chosen?'],
  ['query-execution.html', 'Query execution', 'Queries', 'How do operators and threads produce rows?'],
  ['functions.html', 'Expressions and functions', 'Queries', 'How are values computed?'],
  ['data-sources.html', 'Data sources and formats', 'Extend', 'Which outside files and systems can it read?'],
  ['extensions.html', 'Extensions', 'Extend', 'What can be added without changing the core?'],
  ['partitioning.html', 'Partitioning', 'Distribution', 'How is data split, and how is the right part found?'],
  ['replication.html', 'Replication and consistency', 'Distribution', 'How are copies kept, and what may a reader see?'],
  ['distributed-queries.html', 'Distributed execution', 'Distribution', 'How do a query and a commit span machines?'],
  ['source-map.html', 'Source map', 'Code', 'Which directory does what?'],
  ['contribute.html', 'Contribute', 'Code', 'How to build, test and change it']
];

// The main path of one request, drawn on every Overview.
const REQUEST_PATH = ['clients.html', 'parsing.html', 'query-planning.html', 'query-execution.html',
  'transactions.html', 'memory.html', 'storage.html'];

// A database's topics: [file, title, group, what it answers, planned].
// planned: not written yet, so shown without a link. omit: does not apply, so not shown.
// extra: the database's own topics, placed at the end of their group.
function pagesFor({planned = [], omit = [], extra = []} = {}) {
  const pages = TOPICS.filter(([file]) => !omit.includes(file))
    .map(topic => [...topic, planned.includes(topic[0])]);
  extra.forEach(page => {
    const last = pages.map(p => p[2]).lastIndexOf(page[2]);
    pages.splice(last < 0 ? pages.length : last + 1, 0, page);
  });
  return pages;
}

// Every database on the site. Add one entry per database; see README.md.
// summary is shown only when the description cannot be read from GitHub.
const DATABASES = [
  {
    id: 'ladybugdb',
    name: 'LadybugDB',
    repo: 'LadybugDB/ladybug', // owner/name on GitHub
    summary: 'Embedded property graph database queried with Cypher: query pipeline, storage, transactions, joins and indexes.',
    version: '0.25.0',
    source: 'https://github.com/LadybugDB/ladybug/tree/6dacef83c43dff8629d173f2462b7735c863b729',
    // a long topic can be split into parts, shown as a second row of tabs
    parts: {
      'storage.html': [
        ['storage.html', 'Files and layout'],
        ['storage-csr.html', 'Relationships (CSR)'],
        ['storage-pages.html', 'Pages and compression'],
        ['storage-metadata.html', 'Metadata and row versions']
      ],
      'indexes.html': [
        ['indexes.html', 'Upkeep and use'],
        ['indexes-hash.html', 'Hash index'],
        ['indexes-art.html', 'ART index']
      ],
      'query-execution.html': [
        ['query-execution.html', 'Pipelines and vectors'],
        ['query-execution-paths.html', 'Variable-length paths']
      ]
    },
    pages: pagesFor({
      omit: ['replication.html', 'distributed-queries.html']
    })
  },
  {
    id: 'datafusion',
    name: 'Apache DataFusion',
    repo: 'apache/datafusion', // owner/name on GitHub
    summary: 'Extensible SQL and DataFrame query engine written in Rust, using Apache Arrow as its in-memory format.',
    version: '56.1.0',
    source: 'https://github.com/apache/datafusion/tree/f473f56dcbd4247c8c1ce38c42f674e1d58a5496',
    pages: pagesFor({
      planned: [
        'core-ideas.html', 'clients.html', 'processes.html', 'memory.html',
        'catalog.html', 'writes.html', 'query-journey.html', 'parsing.html',
        'query-planning.html', 'query-execution.html', 'functions.html', 'data-sources.html',
        'extensions.html', 'partitioning.html', 'source-map.html', 'contribute.html'
      ],
      omit: ['storage.html', 'indexes.html', 'transactions.html', 'recovery.html', 'replication.html',
        'distributed-queries.html']
    })
  }
];
