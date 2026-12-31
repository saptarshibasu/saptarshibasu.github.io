# Run the database

Reading the code misses things: a message no code prints any more, an automatic conversion, a table
that starts with an empty part. Running example statements finds them. Do this once per database,
then reuse the installation for every topic.

1. **Prefer the recorded commit itself.** If the project builds with one ordinary command and its
   build tool is installed, build it from the temporary source folder, in the background, with the
   output in `<temporary folder>/database-builds/<id>`. Use the project's lock file, and a debug
   build unless speed matters.
2. **Otherwise use the official package of the same version.** Ask the owner before downloading it:
   name the file or package, its source, size and version. If the answer is no, go on from the
   source alone and say so in your report. If only another version can be had, check with
   `git diff --stat` that the code you test is the same; the recorded commit decides.
3. **Keep it separate.** Never install a service or connect to a database the owner uses. Use
   throwaway data in a temporary folder, and delete it afterwards.

Write the start command and version once under "Running it" at the top of `<id>/SOURCES.md`, so the
next session need not work it out again.

For each topic, run what the page claims:

- every example statement, with default settings;
- every error message quoted;
- `EXPLAIN` for claims about plans, with enough rows for the planner to have a choice;
- default values, limits, and what is refused;
- for recovery: commit, end the process without closing the database, open it again, count rows.

A result that disagrees with the page is a finding: read the code again before changing the text.
In `SOURCES.md`, write under the topic what was run and on which version, for example
"Run on 1.4.2: examples, error messages."
