// The groups of topics, in reading order: [name, what the group is about].
const GROUPS = [
  ['Start', 'What this database is'],
  ['Process and memory', 'What runs, who connects, and how they share memory'],
  ['Storage', 'How the database stores data on disk and finds it again'],
  ['Transactions', 'How changes stay correct with many users and after a crash'],
  ['Queries', 'How query text becomes rows'],
  ['Extend', 'How it uses outside data and new features'],
  ['Distribution', 'How it divides and copies data and work'],
  ['Code', 'Where things are, and how to change them']
];

// The standard topics: [file, title, group, what it answers]. Every database uses these file
// names, so the switcher can stay on the same topic.
const TOPICS = [
  ['index.html', 'Overview', 'Start', 'Key facts, the data model and a map of the parts'],
  ['core-ideas.html', 'Core ideas', 'Start', 'The ideas that make it different'],
  ['clients.html', 'Clients and sessions', 'Process and memory', 'How do applications connect and get results?'],
  ['processes.html', 'Processes and threads', 'Process and memory', 'What runs, and what works in the background?'],
  ['memory.html', 'Memory and buffers', 'Process and memory', 'What is in memory, and what happens if it is full?'],
  ['storage.html', 'Files and pages', 'Storage', 'Which files exist, and what is inside them?'],
  ['catalog.html', 'Catalog and types', 'Storage', 'How does it know its tables, columns and types?'],
  ['indexes.html', 'Indexes', 'Storage', 'How does it find a row without a full scan?'],
  ['writes.html', 'Writes and maintenance', 'Storage', 'How does a change reach the disk, and what removes old data?'],
  ['transactions.html', 'Transactions and concurrency', 'Transactions', 'Who sees which change, and when?'],
  ['recovery.html', 'Logging and recovery', 'Transactions', 'What survives a crash, and how?'],
  ['query-journey.html', 'Query journey', 'Queries', 'What are the steps of one query?'],
  ['parsing.html', 'Parsing and binding', 'Queries', 'How does it read and check query text?'],
  ['query-planning.html', 'Planning and optimization', 'Queries', 'How does it choose the cheapest plan?'],
  ['query-execution.html', 'Query execution', 'Queries', 'How do operators and threads produce rows?'],
  ['functions.html', 'Expressions and functions', 'Queries', 'How does it compute values?'],
  ['data-sources.html', 'Data sources and formats', 'Extend', 'Which outside files and systems can it read?'],
  ['extensions.html', 'Extensions', 'Extend', 'What can you add without a change to the core?'],
  ['partitioning.html', 'Partitioning', 'Distribution', 'How does it divide data and find the right part?'],
  ['replication.html', 'Replication and consistency', 'Distribution', 'How does it keep copies, and what can a reader see?'],
  ['distributed-queries.html', 'Distributed execution', 'Distribution', 'How do a query and a commit use several machines?'],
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
// Words that readers search for, and the word that the pages use for the same idea.
const ALSO_CALLED = {
  isolation: 'versions', snapshot: 'versions', concurrency: 'versions', mvcc: 'versions', shuffle: 'repartition', exchange: 'repartition',
  btree: 'index', vectorized: 'vectors', vectorised: 'vectors', optimiser: 'optimizer', leapfrog: 'intersect',
  journal: 'wal', durability: 'recovery', oom: 'memory', compaction: 'checkpoint', predicate: 'filter', pushdown: 'skip'
};

const DATABASES = [
  {
    id: 'ladybugdb',
    name: 'LadybugDB',
    repo: 'LadybugDB/ladybug', // owner/name on GitHub
    summary: 'Embedded property graph database with the Cypher query language.',
    version: '0.25.0',
    source: 'https://github.com/LadybugDB/ladybug/tree/6dacef83c43dff8629d173f2462b7735c863b729',
    date: '2026-12-25', // of that commit
    // for readers with experience: [page or page#id, technical name], shown on the Overview
    deep: [
      ['query-planning.html#intersect', 'Worst-case optimal joins'],
      ['query-execution.html#factorization', 'Factorization'],
      ['query-execution.html#selection-vectors', 'Selection vectors'],
      ['storage-csr.html', 'CSR on disk'],
      ['transactions.html#row-versions', 'Row versions (MVCC)'],
      ['recovery.html', 'Checkpoints and crash recovery'],
      ['indexes-art.html', 'ART index']
    ],
    // a long topic can be split into parts, shown below the topic in the menu. The first entry is the topic itself
    parts: {
      'clients.html': [
        ['clients.html', 'Connections and sessions'],
        ['clients-queries.html', 'Queries and results']
      ],
      'storage.html': [
        ['storage.html', 'Files and layout'],
        ['storage-csr.html', 'Relationships (CSR)'],
        ['storage-pages.html', 'Pages and compression'],
        ['storage-metadata.html', 'Metadata and row versions']
      ],
      'indexes.html': [
        ['indexes.html', 'Maintenance and use'],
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
    summary: 'Extensible SQL and DataFrame query engine in Rust, with Apache Arrow as its memory format.',
    version: '57.0.0-dev',
    source: 'https://github.com/apache/datafusion/tree/24532746cd97822ddef12b4a693f96fb6b4015b9',
    date: '2026-12-31', // of that commit
    deep: [
      ['query-execution-joins.html#dynamic', 'Dynamic filters'],
      ['query-execution-joins.html#joins', 'The join algorithms'],
      ['data-sources-parquet.html', 'Parquet pruning'],
      ['partitioning.html', 'Repartition and backpressure'],
      ['memory.html', 'Memory pools and spills'],
      ['query-planning.html', 'Optimizer rules'],
      ['catalog.html#view', 'String views']
    ],
    parts: {
      'clients.html': [
        ['clients.html', 'Sessions and settings'],
        ['clients-results.html', 'Results and streams']
      ],
      'memory.html': [
        ['memory.html', 'Limits and spills'],
        ['memory-caches.html', 'File caches']
      ],
      'query-execution.html': [
        ['query-execution.html', 'Batches and streams'],
        ['query-execution-joins.html', 'Group by and joins']
      ],
      'data-sources.html': [
        ['data-sources.html', 'Tables and files'],
        ['data-sources-parquet.html', 'Parquet']
      ]
    },
    pages: pagesFor({
      omit: ['storage.html', 'indexes.html', 'transactions.html', 'recovery.html', 'replication.html',
        'distributed-queries.html']
    })
  },
  {
    id: 'calcite',
    name: 'Apache Calcite',
    repo: 'apache/calcite', // owner/name on GitHub
    summary: 'SQL parser, query optimizer and adapters in Java, for programs that keep the data elsewhere.',
    version: '1.44.0-SNAPSHOT',
    source: 'https://github.com/apache/calcite/tree/a7e5e3cdc36be7ee4eb73e7f94e565a73870209b',
    date: '2027-01-01', // of that commit
    deep: [
      ['query-planning.html#traits', 'Traits and conventions'],
      ['query-planning.html#cost', 'Cost model'],
      ['query-planning-views.html#lattice', 'Lattices'],
      ['query-execution.html#code', 'Code generation'],
      ['query-execution-joins.html#subquery', 'Decorrelation'],
      ['data-sources-jdbc.html', 'Push down to JDBC'],
      ['extensions.html#parts', 'Planner and RelBuilder']
    ],
    pages: pagesFor({
      omit: ['storage.html', 'indexes.html', 'transactions.html', 'recovery.html',
        'partitioning.html', 'replication.html', 'distributed-queries.html']
    }),
    parts: {
      'query-planning.html': [
        ['query-planning.html', 'Rules and costs'],
        ['query-planning-views.html', 'Materialized views']
      ],
      'data-sources.html': [
        ['data-sources.html', 'Files and adapters'],
        ['data-sources-jdbc.html', 'Other databases (JDBC)']
      ],
      'query-execution.html': [
        ['query-execution.html', 'Steps and rows'],
        ['query-execution-joins.html', 'Joins and groups']
      ]
    }
  }
];
