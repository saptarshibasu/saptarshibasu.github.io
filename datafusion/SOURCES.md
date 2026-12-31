# Apache DataFusion sources

Repository: https://github.com/apache/datafusion, version 56.1.0, commit `f473f56dcbd4247c8c1ce38c42f674e1d58a5496`.

Read it with `python tools/source.py datafusion`.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## index.html

- `README.md`
- `datafusion/core/Cargo.toml`
- `datafusion/core/src/lib.rs`
- `datafusion/datasource-avro/src/file_format.rs`

## Not written yet: where to start

Found by name with the scout script in tools/, so check them. "Nothing found" may mean the topic does not apply.

- `core-ideas.html`: nothing found by name
- `clients.html`: `datafusion/physical-plan/src/joins/hash_join/exec/prepared.rs`, `datafusion/ffi/src/session/mod.rs`, `datafusion/core/src/execution/session_state.rs`, `datafusion/physical-expr/src/expressions/in_list/result.rs`, `datafusion/session/src/session.rs`, `datafusion/core/src/execution/session_state_defaults.rs`, `datafusion/session/src/lib.rs`, `datafusion/spark/src/session_state.rs`
- `processes.html`: `datafusion-cli/src/main.rs`
- `memory.html`: `datafusion/physical-plan/src/spill/mod.rs`, `datafusion/physical-plan/src/buffer.rs`, `datafusion/execution/src/memory_pool/mod.rs`, `datafusion/execution/src/cache/default_cache.rs`, `datafusion/physical-plan/src/spill/spill_pool.rs`, `datafusion/expr/src/window_frame.rs`, `datafusion/physical-plan/src/aggregates/spill.rs`, `datafusion/execution/src/cache/mod.rs`
- `catalog.html`: `datafusion/expr/src/logical_plan/ddl.rs`, `datafusion/catalog/src/information_schema.rs`, `datafusion/physical-expr-adapter/src/schema_rewriter.rs`, `datafusion/datasource-parquet/src/schema_coercion.rs`, `datafusion/substrait/src/logical_plan/consumer/types.rs`, `datafusion/expr/src/expr_schema.rs`, `datafusion/optimizer/src/analyzer/type_coercion.rs`, `datafusion/substrait/src/logical_plan/producer/types.rs`
- `writes.html`: `datafusion/physical-plan/src/analyze.rs`, `datafusion/physical-optimizer/src/update_aggr_exprs.rs`, `datafusion/ffi/src/insert_op.rs`
- `query-journey.html`: `datafusion/sql/src/statement.rs`, `datafusion/ffi/src/session/mod.rs`, `datafusion/sql/src/query.rs`, `datafusion/core/src/execution/session_state.rs`, `datafusion/expr/src/logical_plan/statement.rs`, `datafusion/physical-plan/src/recursive_query.rs`, `datafusion/ffi/src/query_planner.rs`, `datafusion/session/src/session.rs`
- `parsing.html`: `datafusion/sql/src/parser.rs`, `datafusion/sql/src/unparser/ast.rs`, `datafusion/sql/src/resolve.rs`, `datafusion/optimizer/src/analyzer/resolve_grouping_function.rs`, `datafusion/optimizer/src/analyzer/mod.rs`, `datafusion/common/src/parsers.rs`, `datafusion/optimizer/src/analyzer/type_coercion.rs`
- `query-planning.html`: `datafusion/sql/src/unparser/rewrite.rs`, `datafusion/sql/src/planner.rs`, `datafusion/physical-expr/src/planner.rs`, `datafusion/core/src/physical_planner.rs`, `datafusion/functions-nested/src/cardinality.rs`, `datafusion/physical-expr-adapter/src/rewrite.rs`, `datafusion/expr/src/planner.rs`, `datafusion/optimizer/src/optimizer.rs`
- `query-execution.html`: `datafusion/physical-plan/src/operator_statistics/mod.rs`, `datafusion/physical-plan/src/explain.rs`, `datafusion/expr-common/src/operator.rs`, `datafusion/datasource/src/morsel/mod.rs`, `datafusion/substrait/src/logical_plan/producer/rel/exchange_rel.rs`, `datafusion/substrait/src/logical_plan/consumer/rel/exchange_rel.rs`, `datafusion/datasource/src/morsel/adapters.rs`
- `functions.html`: `datafusion/physical-expr/src/expressions/cast.rs`, `datafusion/expr-common/src/casts.rs`, `datafusion/expr/src/registry.rs`, `datafusion/spark/src/function/conversion/cast.rs`, `datafusion/physical-plan/src/proto/registry.rs`, `datafusion/physical-plan/src/aggregates/mod.rs`, `datafusion/proto-models/src/registry.rs`, `datafusion/physical-expr/src/expressions/try_cast.rs`
- `data-sources.html`: `datafusion/core/src/datasource/file_format/csv.rs`, `datafusion/core/src/datasource/physical_plan/csv.rs`, `datafusion/datasource-parquet/src/reader.rs`, `datafusion/core/src/datasource/physical_plan/parquet.rs`, `datafusion/datasource/src/file_scan_config/mod.rs`, `datafusion/core/src/datasource/file_format/parquet.rs`, `datafusion/execution/src/object_store.rs`, `datafusion/core/src/dataframe/parquet.rs`
- `extensions.html`: `datafusion/expr/src/logical_plan/extension.rs`, `datafusion/common/src/extensions.rs`, `datafusion/substrait/src/extensions.rs`, `datafusion/ffi/src/proto/logical_extension_codec.rs`, `datafusion/ffi/src/proto/physical_extension_codec.rs`, `datafusion/common/src/types/extension.rs`, `datafusion/ffi/src/config/extension_options.rs`, `datafusion/sql/src/unparser/extension_unparser.rs`
- `partitioning.html`: `datafusion/physical-plan/src/repartition/range.rs`, `datafusion/functions-nested/src/range.rs`, `datafusion/physical-plan/src/coalesce_partitions.rs`, `datafusion/physical-plan/src/joins/key_range_bitmap.rs`, `datafusion/ffi/src/udwf/partition_evaluator.rs`, `datafusion/expr/src/partition_evaluator.rs`, `datafusion/functions-window-common/src/partition.rs`, `datafusion/ffi/src/udwf/range.rs`
- `source-map.html`: `datafusion/physical-plan`, `datafusion/functions`, `datafusion/spark`, `datafusion/physical-expr`, `datafusion/common`, `datafusion/substrait`, `datafusion/expr`, `datafusion/ffi`, `datafusion/functions-nested`, `datafusion/optimizer`, `datafusion/core`, `datafusion/datasource`, `datafusion/sql`, `datafusion/functions-aggregate`, `datafusion/physical-optimizer`, `datafusion/datasource-parquet`, `datafusion/functions-aggregate-common`, `datafusion/execution`, `datafusion/catalog`, `datafusion/physical-expr-common`, `datafusion-cli`, `datafusion/expr-common`, `test-utils`, `datafusion/functions-window`
- `contribute.html`: `CONTRIBUTING.md`, `.github/workflows/dependencies.yml`, `.github/workflows/fork_ci_status.yml`
