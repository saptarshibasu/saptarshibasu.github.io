# Move a database to a newer version

1. Find the new release and its commit: `git ls-remote --tags https://github.com/<owner>/<name>`.
   For an annotated tag use the line that ends in `^{}`. In the folder that
   `python tools/source.py <id>` prints, run `git fetch --depth 1 origin <new commit>`.
2. For each page, compare the files listed in its `SOURCES.md` section, in that folder:
   `git diff --stat <old> <new> -- <files>`.
3. Pages whose files did not change need only the new commit in their links. Review the others
   against the diff with `write-topic.md`, one at a time.
4. Replace the commit in the pages, in `SOURCES.md` and in `assets/databases.js`, and update
   `version` there (and any commits under `also`). Check the licence has not changed.
5. Run `python tools/check.py <id>`: it reports links still on the old commit and files that moved.
