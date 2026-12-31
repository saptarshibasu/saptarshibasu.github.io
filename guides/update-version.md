# Move a database to a newer version

1. Get the new commit without disturbing the source folder:
   `git -C ../<name> fetch origin tag <tag>`. Fetching adds the commit and changes no files.
   Add `--depth 1` only if `git -C ../<name> rev-parse --is-shallow-repository` prints `true`:
   in a full clone it would cut the history off.
2. For each page, compare the files listed in its `SOURCES.md` section:
   `git -C ../<name> diff --stat <old> <new> -- <files>`.
3. Pages whose files did not change need only the new commit in their links. Review the others
   against the diff with `write-topic.md`, one at a time.
4. Replace the commit in the pages, in `SOURCES.md` and in `assets/databases.js`, and update
   `version` there (and any commits under `also`). Check the licence has not changed.
5. Run `python tools/check.py <id>`: it reports links still on the old commit and files that moved.
