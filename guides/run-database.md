# Run the database

Reading the code misses things: a message no code prints any more, an automatic conversion, a table
that starts with an empty part. Running example statements finds them. Do this once per database,
then reuse the installation for every topic.

1. **Look for an installation** of the version described, or one close to it.
2. **Otherwise ask the owner before downloading.** Name the file or package, its official source,
   its size and its version. One yes covers this database. If the answer is no, go on from the
   source alone and say so in your report.
3. **Install it in a temporary folder** outside every repository, for example a Python virtual
   environment, an unpacked archive or a container. Never build in the source folder, install a
   service, or connect to a database the owner uses.
4. **Compare versions.** If the release is not the recorded commit, check with
   `git -C ../<name> diff --stat <release tag> <commit> -- <files>` that the code you test is the
   same. If they differ, the recorded commit decides what the page says.
5. **Use throwaway data** in that folder, and delete it afterwards.

For each topic, run what the page claims:

- every example statement, with default settings;
- every error message quoted;
- `EXPLAIN` for claims about plans, with enough rows for the planner to have a choice;
- default values, limits, and what is refused;
- for recovery: commit, end the process without closing the database, open it again, count rows.

A result that disagrees with the page is a finding: read the code again before changing the text.
In `SOURCES.md`, write under the topic what was run and on which version, for example
"Run on 1.4.2: examples, error messages."
