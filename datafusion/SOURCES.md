# Apache DataFusion sources

Repository: https://github.com/apache/datafusion, version 56.1.0, commit `f473f56dcbd4247c8c1ce38c42f674e1d58a5496`.

Read it with `python tools/source.py datafusion`.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## Running it

Built from the recorded commit with `cargo build -p datafusion-cli --locked`, with build output in a
folder beside the source. Plans, errors and metrics on the pages come from that `datafusion-cli`,
run on `orders.parquet`, which `COPY` wrote from the rows in `data.js`. Settings changed are named on
the page.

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
- `datafusion/core/src/dataframe/mod.rs`

## processes.html

- `datafusion/physical-plan/src/repartition/mod.rs`
- `datafusion/physical-plan/src/sorts/sort_preserving_merge.rs`
- `datafusion/physical-plan/src/common.rs`
- `datafusion/physical-plan/src/coop.rs`
- `datafusion/common-runtime/src/common.rs`
- `datafusion-examples/examples/query_planning/thread_pools.rs`

## memory.html

- `datafusion/execution/src/memory_pool/mod.rs`
- `datafusion/execution/src/memory_pool/pool.rs`
- `datafusion/physical-plan/src/sorts/sort.rs`
- `datafusion/physical-plan/src/aggregates/hash_stream.rs`
- `datafusion/physical-plan/src/joins/hash_join/exec.rs`
- `datafusion/physical-plan/src/joins/nested_loop_join.rs`
- `datafusion/execution/src/disk_manager.rs`
- `datafusion/physical-plan/src/spill/in_progress_spill_file.rs`
- `datafusion/physical-plan/src/sorts/multi_level_merge.rs`
- `datafusion/execution/src/cache/cache_manager.rs`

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

## Not written yet: where to start

Found by name with the scout script in tools/, so check them. "Nothing found" may mean the topic does not apply.

- `core-ideas.html`: nothing found by name
- `parsing.html`: `datafusion/sql/src/parser.rs`, `datafusion/sql/src/unparser/ast.rs`, `datafusion/sql/src/resolve.rs`, `datafusion/optimizer/src/analyzer/resolve_grouping_function.rs`, `datafusion/optimizer/src/analyzer/mod.rs`, `datafusion/common/src/parsers.rs`, `datafusion/optimizer/src/analyzer/type_coercion.rs`
- `query-planning.html`: `datafusion/sql/src/unparser/rewrite.rs`, `datafusion/sql/src/planner.rs`, `datafusion/physical-expr/src/planner.rs`, `datafusion/core/src/physical_planner.rs`, `datafusion/functions-nested/src/cardinality.rs`, `datafusion/physical-expr-adapter/src/rewrite.rs`, `datafusion/expr/src/planner.rs`, `datafusion/optimizer/src/optimizer.rs`
- `query-execution.html`: `datafusion/physical-plan/src/operator_statistics/mod.rs`, `datafusion/physical-plan/src/explain.rs`, `datafusion/expr-common/src/operator.rs`, `datafusion/datasource/src/morsel/mod.rs`, `datafusion/substrait/src/logical_plan/producer/rel/exchange_rel.rs`, `datafusion/substrait/src/logical_plan/consumer/rel/exchange_rel.rs`, `datafusion/datasource/src/morsel/adapters.rs`
- `functions.html`: `datafusion/physical-expr/src/expressions/cast.rs`, `datafusion/expr-common/src/casts.rs`, `datafusion/expr/src/registry.rs`, `datafusion/spark/src/function/conversion/cast.rs`, `datafusion/physical-plan/src/proto/registry.rs`, `datafusion/physical-plan/src/aggregates/mod.rs`, `datafusion/proto-models/src/registry.rs`, `datafusion/physical-expr/src/expressions/try_cast.rs`
- `data-sources.html`: `datafusion/core/src/datasource/file_format/csv.rs`, `datafusion/core/src/datasource/physical_plan/csv.rs`, `datafusion/datasource-parquet/src/reader.rs`, `datafusion/core/src/datasource/physical_plan/parquet.rs`, `datafusion/datasource/src/file_scan_config/mod.rs`, `datafusion/core/src/datasource/file_format/parquet.rs`, `datafusion/execution/src/object_store.rs`, `datafusion/core/src/dataframe/parquet.rs`
- `extensions.html`: `datafusion/expr/src/logical_plan/extension.rs`, `datafusion/common/src/extensions.rs`, `datafusion/substrait/src/extensions.rs`, `datafusion/ffi/src/proto/logical_extension_codec.rs`, `datafusion/ffi/src/proto/physical_extension_codec.rs`, `datafusion/common/src/types/extension.rs`, `datafusion/ffi/src/config/extension_options.rs`, `datafusion/sql/src/unparser/extension_unparser.rs`
- `partitioning.html`: `datafusion/physical-plan/src/repartition/range.rs`, `datafusion/functions-nested/src/range.rs`, `datafusion/physical-plan/src/coalesce_partitions.rs`, `datafusion/physical-plan/src/joins/key_range_bitmap.rs`, `datafusion/ffi/src/udwf/partition_evaluator.rs`, `datafusion/expr/src/partition_evaluator.rs`, `datafusion/functions-window-common/src/partition.rs`, `datafusion/ffi/src/udwf/range.rs`
- `contribute.html`: `CONTRIBUTING.md`, `.github/workflows/dependencies.yml`, `.github/workflows/fork_ci_status.yml`
