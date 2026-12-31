# LadybugDB sources

Repository: https://github.com/LadybugDB/ladybug, version 0.25.0, commit `6dacef83c43dff8629d173f2462b7735c863b729`.

Read it with `python tools/source.py ladybugdb`.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## Running it

Command: `{builds}/ladybugdb/src/lbug_shell --no_agent --no_stats --no_progress_bar --mode csv -p . graph.db`

Build only the shell, outside the source folder, with a C++20 compiler, CMake, Ninja and OpenSSL 3:
`cmake -G Ninja -S <source> -B <builds>/ladybugdb -DCMAKE_BUILD_TYPE=Release -DAUTO_UPDATE_GRAMMAR=OFF
-DBUILD_SHARED_LBUG=OFF -DBUILD_SINGLE_FILE_HEADER=OFF`, then `cmake --build <builds>/ladybugdb
--target lbug_shell`. `AUTO_UPDATE_GRAMMAR=OFF` keeps the source unchanged. On Windows, run both in the
developer prompt of Visual Studio, and give `-DOPENSSL_ROOT_DIR` if CMake does not find OpenSSL.

`examples/` holds the statements behind the pages. `python tools/run.py ladybugdb --check` runs them
all. These claims were run on 0.25.0 by hand, because they need more than one database or start option:

- `ATTACH` of another LadybugDB file: its tables become the default, every write and `DETACH` are
  refused, also after `USE main`.
- `-d 64` (a pool of 64 MB) and a large sort: "The buffer pool is full and no memory could be freed". On `memory.html`: a scan of `Item`, then `count(DISTINCT x)` over 5 million
  numbers, which fails, then a query that works. `CALL bm_info()` gives the use after each.
- A second process: refused for writes, permitted with `-r`.
- The bytes of page 0, compared with `storage-pages.html`.
- The logical plans on `query-journey.html`, before and after the optimizer, with the environment variable
  `LBUG_DUMP_LOGICAL=1` set for the command above.
- A log without a checkpoint: the next open applies it and removes the file.

## index.html

No source file recorded.

## query-journey.html

- `src/main/client_context.cpp`
- `src/parser`
- `src/binder`
- `src/planner`
- `src/optimizer`
- `src/processor`
- `src/processor/map`
- `src/parser/visitor`

## source-map.html

No source file recorded.
- `src/`
- `docs/`

## storage.html

- `src/storage/database_header.cpp`
- `src/storage/storage_manager.cpp`
- `src/storage/checkpointer.cpp`
- `src/storage/table/csr_node_group.cpp`
- `src/storage/table/csr_chunked_node_group.cpp`
- `docs/checkpoint_recovery.md`

## storage-pages.html

- `src/storage/database_header.cpp`
- `src/storage/table/column_chunk_metadata.cpp`
- `src/storage/table/column_chunk_data.cpp`
- `src/storage/table/column.cpp`
- `src/include/storage/compression/compression.h`
- `src/storage/table/column_reader_writer.cpp`

## storage-metadata.html

- `src/storage/storage_manager.cpp`
- `src/storage/table/version_info.cpp`
- `src/storage/table/node_group.cpp`
- `src/storage/table/csr_node_group.cpp`
- `src/storage/table/column_reader_writer.cpp`

## catalog.html

- `src/catalog/catalog.cpp`
- `src/catalog/catalog_entry`
- `src/catalog/catalog_set.cpp`
- `src/common/types/types.cpp`
- `src/include/common/types/string_t.h`

## memory.html

- `src/function/table/bm_info.cpp`
- `src/include/common/constants.h`
- `src/main/database.cpp`
- `src/main/settings.cpp`
- `src/processor/operator/persistent/node_batch_insert.cpp`
- `src/storage/buffer_manager/buffer_manager.cpp`
- `src/storage/buffer_manager/memory_manager.cpp`
- `src/storage/buffer_manager/spiller.cpp`
- `src/storage/table/in_mem_chunked_node_group_collection.cpp`

## transactions.html

- `src/include/storage/table/version_info.h`
- `src/include/storage/table/update_info.h`
- `src/include/storage/undo_buffer.h`

## recovery.html

- `docs/checkpoint_recovery.md`
- `src/include/storage/wal/record`
- `src/include/storage/wal/record/wal_record_base.h`
- `src/processor/operator/simple/export_db.cpp`
- `src/storage/checkpointer.cpp`
- `src/storage/shadow_file.cpp`
- `src/storage/wal/wal.cpp`
- `src/storage/wal/wal_replayer.cpp`

## query-planning.html

- `src/optimizer`
- `src/optimizer/optimizer.cpp`
- `src/planner/join_order/cost_model.cpp`
- `src/planner/plan/append_join.cpp`
- `src/planner/plan/plan_join_order.cpp`
- `src/include/planner/subplans_table.h`
- `src/processor/operator/intersect/intersect.cpp`
- `test/test_files/hint/hint.test`

## contribute.html

- `docs/build_tips.md`
- `docs/testing.md`
- `CONTRIBUTING.md`

## core-ideas.html

A summary: see the pages it links to.

## storage-csr.html

- `src/storage/table/column.cpp`
- `src/storage/table/csr_chunked_node_group.cpp`
- `src/storage/table/csr_node_group.cpp`

## query-execution.html

- `docs/morsel_parallelism.md`
- `docs/selection_vectors.md`
- `docs/multi_parent_lifetime.md`
- `docs/semi_mask_in_scan.md`
- `src/processor/operator/scan/scan_node_table.cpp`
- `src/include/main/client_config.h`
- `src/include/main/settings.h`
- `src/main/client_context.cpp`

## query-execution-paths.html

- `src/function/gds`

## indexes-hash.html

- `src/storage/index/hash_index.cpp`
- `src/include/storage/index/hash_index_slot.h`
- `src/include/storage/index/hash_index_utils.h`

## indexes-art.html

- `src/storage/index/art_index.cpp`
- `src/storage/index/art_index_disk.cpp`
- `docs/art_index.md`
- `src/binder/bind/bind_ddl.cpp`
- `test/test_files/ddl/ddl_empty.test`

## indexes.html

- `src/storage/table/node_table.cpp`
- `src/optimizer/filter_push_down_optimizer.cpp`
- `src/processor/operator/ddl/create_index.cpp`
- `src/processor/operator/persistent/node_batch_insert.cpp`
- `src/catalog/catalog_entry/index_catalog_entry.cpp`
- `src/storage/unique_constraint_checker.cpp`
- `docs/unique_constraints.md`
- `src/extension/extension.cpp`

## clients.html

- `src/c_api`
- `src/include/main/client_config.h`
- `src/include/main/connection.h`
- `src/include/main/database.h`
- `src/main/client_context.cpp`
- `src/main/connection.cpp`
- `src/main/db_config.cpp`
- `src/main/database_manager.cpp`
- `src/main/settings.cpp`
- `tools`

## clients-queries.html

- `src/common/task_system/task_scheduler.cpp`
- `src/include/main/client_context.h`
- `src/main/client_context.cpp`
- `src/main/prepared_statement.cpp`
- `src/main/query_result/arrow_query_result.cpp`
- `src/main/query_result/materialized_query_result.cpp`
- `src/processor/operator/physical_operator.cpp`

## processes.html

- `src/common/task_system/task_scheduler.cpp`
- `src/main/database.cpp`
- `src/processor/processor.cpp`
- `src/storage/storage_manager.cpp`
- `src/storage/wal/wal_replayer.cpp`
- `src/transaction/transaction_manager.cpp`
- `test/api/db_locking_test.cpp`

## writes.html

- `src/binder/bind/bind_updating_clause.cpp`
- `src/planner/join_order/cardinality_estimator.cpp`
- `src/processor/operator/persistent/node_batch_insert.cpp`
- `src/processor/operator/persistent/rel_batch_insert.cpp`
- `src/storage/free_space_manager.cpp`
- `src/storage/local_storage/local_storage.cpp`
- `src/storage/optimistic_allocator.cpp`
- `src/storage/page_manager.cpp`
- `src/storage/stats`
- `src/storage/table/node_table.cpp`
- `src/storage/table/rel_table.cpp`

## parsing.html

- `docs/grammar.md`
- `src/antlr4/Cypher.g4`
- `src/binder`
- `src/binder/bind_expression`
- `src/binder/binder.cpp`
- `src/binder/bound_statement_rewriter.cpp`
- `src/binder/expression_binder.cpp`
- `src/binder/expression_visitor.cpp`
- `src/binder/rewriter/match_clause_pattern_label_rewriter.cpp`
- `src/common/exception/message.cpp`
- `src/parser/antlr_parser/lbug_cypher_parser.cpp`
- `src/parser/antlr_parser/parser_error_listener.cpp`
- `src/parser/parser.cpp`
- `src/parser/transform`
- `src/parser/transformer.cpp`
- `third_party/antlr4_cypher`

## functions.html

- `src/catalog/catalog.cpp`
- `src/expression_evaluator`
- `src/function/built_in_function_utils.cpp`
- `src/function/function_collection.cpp`
- `src/include/function/aggregate/avg.h`
- `src/include/function/aggregate_function.h`
- `src/include/function/binary_function_executor.h`
- `src/include/function/boolean/boolean_functions.h`
- `src/include/function/unary_function_executor.h`
- `src/processor/operator/aggregate`

## data-sources.html

- `docs/foreign_rel_table.md`
- `docs/icebug-disk.md`
- `src/binder/bind/bind_file_scan.cpp`
- `src/common/file_system/virtual_file_system.cpp`
- `src/function/export`
- `src/main/client_context.cpp`
- `src/optimizer/filter_push_down_optimizer.cpp`
- `src/optimizer/foreign_join_push_down_optimizer.cpp`
- `src/optimizer/projection_push_down_optimizer.cpp`
- `src/processor/operator/persistent/reader`
- `src/processor/operator/persistent/reader/csv/csv_boundary_scanner.cpp`
- `src/processor/operator/persistent/reader/csv/parallel_csv_reader.cpp`
- `src/processor/operator/persistent/reader/npy/npy_reader.cpp`
- `src/processor/operator/persistent/reader/parquet/parquet_reader.cpp`
- `src/storage/table/foreign_rel_table.cpp`
- `src/main/database_manager.cpp`

## extensions.html

- `CMakeLists.txt`
- `docs/extensions.md`
- `docs/writable_storage_extensions.md`
- `src/extension/extension.cpp`
- `src/extension/extension_entries.cpp`
- `src/extension/extension_installer.cpp`
- `src/extension/extension_manager.cpp`
- `src/include/extension`
- `src/include/main/database.h`

## partitioning.html

- `docs/partitioning.md`
- `src/binder/bind/bind_ddl.cpp`
- `src/catalog/catalog.cpp`
- `src/optimizer/partition_pruning.cpp`
- `src/processor/partition_routing.cpp`
- `src/storage/partition_storage_registry.cpp`
- `src/storage/storage_utils.cpp`
