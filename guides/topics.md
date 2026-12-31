# What each topic must answer

Read only the section for your topic: search for its file name. "Look for" lists words to search for
in folder, file and function names; projects differ, so treat them as a start.

For a query engine or library without its own storage, keep a topic when the engine does that work on
other systems' files (for example `writes.html`: how query results are written out). Omit it when the
work belongs to the application or the storage system, and say so on the Overview.

## index.html: Overview

The "At a glance" facts and the data model on one small example that later pages reuse. `<div id="map">` draws the map of topics by itself.

Look for: readme, license, database, config.

## core-ideas.html: Core ideas

The three to six ideas that set this database apart, two sentences each. Only a summary: the diagram goes on the topic page it links to. Write it last.

Use the technical name as the heading (for example "Factorization"), so that readers can recognize it and look it up, and explain it below in plain words.

Test each idea: if the sentence is just as true of most other databases, it is not a core idea. Methods that are standard for this kind of database (for example pipelines, or a write-ahead log) get at most one closing line with links. Fewer good ideas are better than six.

Look for: the finished pages.

## clients.html: Clients and sessions

How applications connect, what a session holds, prepared statements, how results are returned (all at once or streamed), permissions.

Look for: connection, session, client context, protocol, prepared, result, auth, settings.

## processes.html: Processes and threads

Embedded or server; one process, threads, or a process per connection. Background work and what wakes it. What is shared and how it is protected.

Look for: main, server, scheduler, worker, thread pool, background, latch.

## memory.html: Memory and buffers

Buffer manager: page states, pinning, eviction, size limits. How and when changed pages are written. Query memory, and spilling to disk.

Look for: buffer, cache, evict, pin, frame, memory pool, arena, spill, temporary file.

## storage.html: Files and pages

Which files exist and when. Does each hold several groups or tables? What is in a page, byte by byte where fixed? Where is one example record? What gets rewritten on change? Where is the metadata that locates data, how is it encoded and when is it read? Compression against data types, and whether data can be processed without decompressing.

Look for: storage, file, page, block, segment, header, metadata, compression, sstable.

## catalog.html: Catalog and types

What the catalog records, how it is stored and read, schema changes and who sees them, data types and their representation.

Look for: catalog, schema, entry, ddl, alter, type.

## indexes.html: Indexes

Each index type and its layout on disk. Upkeep on insert, update, delete, rollback and checkpoint. Where definitions are recorded, and when a query uses one. One part per large index type.

Look for: index, btree, nbtree, hash, art, zone map, bloom, vector, full text.

## writes.html: Writes and maintenance

The path of an insert, update and delete to disk. Bulk load. What reclaims space and when. Statistics: what is collected and who reads it.

Look for: insert, update, delete, copy, append, vacuum, compaction, free space, analyze.

## transactions.html: Transactions and concurrency

Isolation levels and who sees which row. Where versions and deleted flags live, in memory and on disk. Locks, conflicts and deadlocks.

Look for: transaction, mvcc, version, snapshot, visibility, lock, conflict, undo.

## recovery.html: Logging and recovery

What is logged and what is not, and what each record holds. The commit point. Checkpoints, and how changed pages reach disk. A crash at each step, and replay. Backup.

Look for: wal, xlog, log, write ahead, checkpoint, replay, redo, recovery, fsync, backup.

## query-journey.html: Query journey

For each stage of one query: what goes in, what comes out, which directory does it.

Look for: client context, connection, execute, session, statement, query, driver.

## parsing.html: Parsing and binding

Grammar, syntax tree, name and type checks, errors.

Look for: grammar, lexer, parser, ast, binder, analyzer, resolve.

## query-planning.html: Planning and optimization

How plans are searched and costed, join order, the rewrite rules and their order, views and materialized views.

Look for: planner, optimizer, rule, cost, cardinality, join order, rewrite.

## query-execution.html: Query execution

Execution model, operators, join algorithms, parallelism, plan and profile output. Link to Memory and buffers for spilling.

Look for: executor, operator, pipeline, vector, morsel, exchange, explain, profile.

## functions.html: Expressions and functions

How expressions are evaluated (interpreted, vectorized, compiled) and how NULL is handled. How functions are registered, found and chosen. Aggregate state.

Look for: expression, evaluator, function, registry, cast, aggregate, jit.

## data-sources.html: Data sources and formats

External files and databases that can be read or written, how a scan is split, what is pushed down.

Look for: reader, scan, parquet, csv, foreign, connector, adapter, object store.

## extensions.html: Extensions

What can be extended, and how an extension is found, loaded and trusted.

Look for: extension, plugin, hook, load, install, api.

## partitioning.html: Partitioning

How data is split, on one machine or several, and how reads and writes find the right part. What happens when parts change.

Look for: partition, shard, range, route, prune, rebalance.

## replication.html: Replication and consistency

What is copied and when, what a reader may see, how a failure is noticed and a new leader chosen.

Look for: replication, replica, standby, leader, follower, consensus, raft, quorum, lag, failover.

## distributed-queries.html: Distributed execution

How a query is split between machines and rows move, and how a commit spans machines.

Look for: distributed, fragment, stage, shuffle, exchange, coordinator, two phase.

## source-map.html: Source map

What each top-level module does, with source and documentation links.

Look for: top-level source folders, architecture documents.

## contribute.html: Contribute

Common change tasks and the files they touch, build and test commands, the test format, pull request rules.

Look for: CONTRIBUTING, build files, CI workflows, test folder.
