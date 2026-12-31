# One branch for each session

Several sessions can work at the same time, because each one has its own branch and folder. The owner
merges each branch through a pull request.

## Start

Do this before you change the first file. Reading and answering questions need no branch.

1. `python tools/branch.py start <name>`, with a name for the work, for example `fix-tabs`. If the
   session already has its own folder, the script says so: work there.
2. Work only in the folder that it prints. If you have a tool that enters a worktree, use it with this
   path. If not, change to the folder, and use its full path for every file.
3. The script also lists the other work in progress. If another branch changes the same database or
   the same guide, tell the owner before you start, and choose a part that it does not touch.

One database belongs to one session at a time for an update to a new version: its build and its
"Still to check" list cannot be shared. New topics of one database can be written in parallel.

Do not touch the main folder, the folders of other sessions, or `git stash`, which all of them share.

## Finish

1. Commit after each step. The hook checks every commit. Never skip it.
2. When the work is done: `python tools/branch.py pr --title "<what it does>" --body <file>`. The body, in
   a temporary file, says what changed, what was checked and what was not, and names the coding
   assistant. The script adds the newest main branch, runs all checks, pushes the branch and opens the
   pull request. If it prints an address instead, open the request with a tool of your own, or give the
   owner the address.
3. Give the owner the link. **Never merge, and never push to the main branch.**
4. For a correction after that, commit on the same branch and run the same command.

After the owner merged it, `python tools/branch.py clean` removes the folder and the branch.

## If both sides changed the same lines

The script stops and names the files. Keep the work of both sides:

- `assets/databases.js` and the list in `index.html`: keep both databases. In `planned`, a topic stays
  only if neither side has written it.
- `<id>/SOURCES.md`: keep both sections.
- A page or a guide: read both versions, and write one that has the facts of both.

Then commit, and run the `pr` command again.
