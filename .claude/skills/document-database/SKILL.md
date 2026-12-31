---
name: document-database
description: Add a database to this site, continue one that is unfinished, or update one from the commits added since the version its pages describe, up to checked, committed pages. Use when the owner names a database to document or update, asks what is new in one, or says to continue.
---

# Document a database

The database: $ARGUMENTS

0. Start a branch: `guides/branches.md`.
1. Run `python tools/status.py`. If it reports this database as unfinished, go on from its "Next" line.
   If the owner asked for an update, or status says one is under way, follow `guides/update-version.md`
   instead of the steps below.
2. If the database is not in `assets/databases.js`, follow `guides/add-database.md`.
3. For each topic, in the order of `tools/status.py`: `guides/write-topic.md` with `guides/writing.md`, then the whole of
   `guides/review-and-test.md`, then one commit. Do not ask between topics.
4. When nothing is left, open the pull request as in `guides/branches.md` and report its link, what was written, what
   was run on the real database, what was not verified, and mistakes corrected on the way.

Everything needed is in the files, so a topic does not need the conversation about the one before. If
the context is long, ask for it to be compacted, or say that a new session can continue, after a commit.
Do not finish a turn between topics just to report progress. If a guide or script was wrong or missing
something, correct it, keep it free of database names, and commit it separately.
