# Run the database

Reading the code misses things: a message no code prints any more, an automatic conversion, a table
that starts with an empty part. Running example statements finds them. Do this once per database,
then reuse the installation for every topic.

1. **Prefer the recorded commit itself.** If the project builds with one ordinary command and its
   build tool is installed, build it in the background, from the folder that
   `python tools/source.py <id>` prints (this also sets its files to the recorded commit), with the output in `<temporary folder>/database-builds/<id>`. Use the project's lock file, and a debug
   build unless speed matters.
2. **Otherwise use the official package of the same version.** Ask the owner before downloading it:
   name the file or package, its source, size and version. If the answer is no, go on from the
   source alone and say so in your report. If only another version can be had, check with
   `git diff --stat` that the code you test is the same; the recorded commit decides.
3. **Keep it separate.** Never install a service or connect to a database the owner uses. Use
   throwaway data in a temporary folder, and delete it afterwards.

Under "Running it" in `<id>/SOURCES.md`, write once how it was built, and the start command in the
form that `tools/run.py -h` describes. Then save the evidence for each topic:

1. `<id>/examples/setup.txt` makes the test data that all topics share. Make a small table for the
   diagrams, and one large enough for claims about plans, skipped data and memory.
2. `<id>/examples/<topic>.txt` holds what the page claims (see the list below), one block each.
3. `python tools/run.py <id> <topic>` prints the results. Compare them with the page, then run it again
   with `--save`. For long output, add a `# show:` line, so that only the numbers you need are printed.

Results must repeat exactly: load the test data on one thread, sort the rows, and do not print values
that depend on the machine. Run each example query of a page and compare its real plan and message with
the page, also when the source code seems clear.

Every number that was measured must come from a saved example. An update can then measure it again with
`python tools/run.py <id> --check`. Put in the examples:

- every example statement, with default settings;
- every error message quoted;
- `EXPLAIN` for claims about plans, with enough rows for the planner to have a choice;
- default values, limits, and what is refused;
- for recovery: commit, end the process without closing the database, open it again, count rows.

A result that disagrees with the page is a finding: read the code again before changing the text.
What a saved example cannot show, such as a crash, a second process or a compiled program: write it
under the topic in `SOURCES.md`, with the version it was run on.
