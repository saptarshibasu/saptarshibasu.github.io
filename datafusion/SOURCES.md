# Apache DataFusion sources

Repository: https://github.com/apache/datafusion, version 57.0.0-dev, commit `24532746cd97822ddef12b4a693f96fb6b4015b9`.

Read it with `python tools/source.py datafusion`.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## Running it

Built from the recorded commit with `cargo build -p datafusion-cli --locked`, with build output in a
folder beside the source. Plans, errors and metrics on the pages come from that `datafusion-cli`,
run on `orders.parquet`, which `COPY` wrote from the rows in `data.js`. Settings changed are named on
the page.

Command: `{builds}/datafusion/debug/datafusion-cli -q -f {file}`

`examples/` holds the statements behind the pages. `python tools/run.py datafusion --check` runs them all.

## index.html

- `README.md`
- `datafusion/core/Cargo.toml`
- `datafusion/core/src/lib.rs`
- `datafusion/datasource-avro/src/file_format.rs`

## source-map.html

The crate folders and the files listed in `source-map.js`, all checked to exist.

- `datafusion/physical-plan/Cargo.toml`

## query-journey.html

- `datafusion/sql/src/parser.rs`
- `datafusion/sql/src/planner.rs`
- `datafusion/optimizer/src/analyzer/mod.rs`
- `datafusion/optimizer/src/optimizer.rs`
- `datafusion/physical-optimizer/src/optimizer.rs`
- `datafusion/physical-plan/src/execution_plan.rs`
- `datafusion/core/src/execution/context/mod.rs`
- `datafusion/core/src/execution/session_state.rs`
- `datafusion/core/src/physical_planner.rs`

## clients.html

- `datafusion/core/src/execution/context/mod.rs`
- `datafusion/core/src/execution/session_state.rs`
- `datafusion/execution/src/config.rs`
- `datafusion/execution/src/runtime_env.rs`

## clients-results.html

- `datafusion/core/src/dataframe/mod.rs`
- `datafusion/physical-plan/src/execution_plan.rs`
- `datafusion/physical-plan/src/coalesce_partitions.rs`
- `datafusion/physical-plan/src/common.rs`
- `datafusion/datasource/src/sink.rs`
- `datafusion-cli/src/exec.rs`

## processes.html

- `datafusion/physical-plan/src/repartition/mod.rs`
- `datafusion/physical-plan/src/sorts/sort_preserving_merge.rs`
- `datafusion/physical-plan/src/common.rs`
- `datafusion/physical-plan/src/coop.rs`
- `datafusion/common-runtime/src/common.rs`
- `datafusion-examples/examples/query_planning/thread_pools.rs`

## memory.html

- `datafusion/physical-plan/src/materialized_cte.rs`
- `datafusion/execution/src/memory_pool/mod.rs`
- `datafusion/execution/src/memory_pool/pool.rs`
- `datafusion/physical-plan/src/sorts/sort.rs`
- `datafusion/physical-plan/src/aggregates/hash_stream.rs`
- `datafusion/physical-plan/src/joins/hash_join/exec.rs`
- `datafusion/physical-plan/src/joins/nested_loop_join.rs`
- `datafusion/execution/src/disk_manager.rs`
- `datafusion/physical-plan/src/spill/in_progress_spill_file.rs`
- `datafusion/physical-plan/src/sorts/multi_level_merge.rs`
- `datafusion/physical-plan/src/coalesce_partitions.rs`
- `datafusion/physical-plan/src/repartition/mod.rs`
- `datafusion/physical-plan/src/windows/window_agg_exec.rs`
- `datafusion/physical-plan/src/windows/bounded_window_agg_exec.rs`
- `datafusion/core/src/execution/context/mod.rs`

## memory-caches.html

- `datafusion/execution/src/cache/cache_manager.rs`
- `datafusion/datasource/src/url.rs`
- `datafusion/catalog-listing/src/table.rs`

## catalog.html

- `datafusion/catalog/src/memory/catalog.rs`
- `datafusion/session/src/table.rs`
- `datafusion/catalog/src/view.rs`
- `datafusion/physical-expr-adapter/src/schema_rewriter.rs`
- `datafusion/sql/src/planner.rs`

## writes.html

- `datafusion/session/src/table.rs`
- `datafusion/catalog-listing/src/table.rs`
- `datafusion/datasource/src/write/demux.rs`
- `datafusion/common/src/config.rs`
- `datafusion/datasource-parquet/src/sink.rs`
- `datafusion/datasource/src/write/orchestration.rs`
- `datafusion/catalog/src/memory/table.rs`

## parsing.html

- `datafusion/sql/src/parser.rs`
- `datafusion/sql/src/planner.rs`
- `datafusion/optimizer/src/analyzer/type_coercion.rs`
- `datafusion/sql/src/utils.rs`

## query-planning.html

- `datafusion/optimizer/src/optimizer.rs`
- `datafusion/core/src/physical_planner.rs`
- `datafusion/physical-optimizer/src/optimizer.rs`
- `datafusion/physical-optimizer/src/join_selection.rs`
- `datafusion/optimizer/src/existence_join_to_aggregate.rs`
- `datafusion/optimizer/src/extract_equijoin_predicate.rs`
- `datafusion/optimizer/src/decorrelate_predicate_subquery.rs`
- `datafusion/optimizer/src/optimize_projections/mod.rs`
- `datafusion/physical-optimizer/src/filter_pushdown.rs`
- `datafusion/physical-optimizer/src/projection_pushdown.rs`
- `datafusion/physical-optimizer/src/ensure_requirements/mod.rs`
- `datafusion/optimizer/src/replace_filter_top1.rs`

## query-execution.html

- `datafusion/physical-plan/src/execution_plan.rs`
- `datafusion/physical-plan/src/filter.rs`
- `datafusion/physical-plan/src/recursive_query.rs`
- `datafusion/physical-plan/src/sorts/partitioned_topk.rs`

## query-execution-joins.html

- `datafusion/physical-plan/src/joins/asof_join/stream.rs`
- `datafusion/physical-plan/src/aggregates/group_values/mod.rs`
- `datafusion/physical-plan/src/joins`
- `datafusion/physical-plan/src/joins/join_hash_map.rs`
- `datafusion/physical-expr/src/expressions/dynamic_filters`
- `datafusion/physical-plan/src/joins/join_index/directory.rs`
- `datafusion/physical-plan/src/joins/join_index/matches.rs`
- `datafusion/physical-plan/src/joins/nested_loop_join.rs`

## functions.html

- `datafusion/physical-expr/src/expressions/binary.rs`
- `datafusion/expr-common/src/signature.rs`
- `datafusion/expr-common/src/accumulator.rs`
- `datafusion/expr-common/src/groups_accumulator.rs`
- `datafusion/functions-aggregate/src/average.rs`

## data-sources.html

- `datafusion/session/src/table.rs`
- `datafusion/catalog-listing/src/table.rs`
- `datafusion/catalog/src/streaming.rs`
- `datafusion/expr/src/table_source.rs`
- `datafusion/datasource/src/file_groups.rs`
- `datafusion/datasource-parquet/src/row_group_filter.rs`
- `datafusion/common/src/parquet_config.rs`

## data-sources-parquet.html

- `datafusion/pruning/src/pruning_predicate.rs`
- `datafusion/datasource-parquet/src/opener/mod.rs`
- `datafusion/datasource-parquet/src/row_group_filter.rs`
- `datafusion/datasource-parquet/src/page_filter.rs`
- `datafusion/catalog-listing/src/table.rs`

## extensions.html

- `datafusion/session/src`
- `datafusion/expr/src/planner.rs`
- `datafusion/optimizer/src/optimizer.rs`
- `datafusion-examples/examples`
- `datafusion/ffi`
- `datafusion/proto`
- `datafusion/substrait`
- `datafusion/ffi/README.md`

## partitioning.html

The stream of each city in the figure comes from `EXPLAIN ANALYZE VERBOSE`, which prints the rows of each
partition, with the settings of the saved examples for this page. Its order of lines changes, so it is not saved.

- `datafusion/physical-expr/src/partitioning.rs`
- `datafusion/physical-optimizer/src/ensure_requirements`
- `datafusion/physical-plan/src/repartition/mod.rs`
- `datafusion/physical-plan/src/repartition/distributor_channels.rs`
- `datafusion/catalog-listing/src/helpers.rs`

## contribute.html

- `datafusion/sqllogictest/test_files`
- `datafusion/sqllogictest/README.md`
- `docs/source/contributor-guide/index.md`
- `docs/source/contributor-guide/testing.md`
- `docs/source/contributor-guide/ai-policy.md`

## core-ideas.html

A summary: see the pages it links to.
