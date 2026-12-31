# Add a database

Do this once per database. It ends with every topic listed as planned and the Overview ready to
write. Then write the topics with `write-topic.md`.

## 1. Find the repository

- Search the web for the project's official site and follow its link to the repository. Check that
  the owner is the project itself, not a fork, a driver or a namesake.
- Ask the owner if two projects share the name, or if the repository is not clearly official.
- Stop and say so if the source is not public. This site is written from source code only.
- The scripts and links need GitHub. If the project lives elsewhere, use its official mirror there.
  If it has none, stop and tell the owner.
- Some databases keep the storage engine or the server in another repository. Set up the one that
  takes the query first, then add the others as in "Several repositories" below.

## 2. Run the setup script

```
python tools/new_db.py <id> "<Name>" <owner>/<repository> --summary "One sentence."
```

The `id` is the name in lower-case letters and digits. The first run lists the newest release tags
and stops. Check on the project's release page or package registry which is the latest stable one,
then run it again with `--tag <tag>`. Always describe the latest stable release.

It fetches that release into the temporary source folder and creates the entry in
`assets/databases.js`, the front-page link, `<id>/index.html`, `<id>/SOURCES.md` with starting points
for each topic, and a draft `<id>/NOTICE.txt`. If it stops with an error it has written none of
these, so correct the cause and run it again.

**Reading the source.** Never clone into a folder next to this repository, and do not use a clone
the owner has. `tools/source.py` fetches the code at the recorded commit and searches it: its `-h`
shows how.

**Several repositories.** Take each at the version that belongs to the described release. List them
in the database's entry with full commits: `also: [['<owner>/<repository>', '<commit>']],`. In
`SOURCES.md` put the repository's name before a path from it: `<repository>:src/file`. Read them with
`python tools/source.py <id>/<repository>`.

## 3. Check the licence

- Read the licence, any `NOTICE` or trademark policy, and the licence of the documentation, which
  can differ from the code's.
- Finish the draft `<id>/NOTICE.txt`: name the licence, keep what it requires, remove `CHANGE-ME`.
  Add the notices of further repositories.
- For source-available, copyleft or proprietary terms, tell the owner what may be quoted before
  writing. Never use leaked or confidential material.

## 4. Finish the entry

1. In `assets/databases.js`, check `name`, `summary` and `version`. The script fills in the commit, in
   `source`, and its `date`. The Overview shows all three, and later updates start from that commit.
2. Move topics that do not apply from `planned` to `omit`. Decide by searching the source, not from
   memory: "nothing found by name" in `SOURCES.md` is a hint, not proof. A query engine without
   storage omits the storage topics; a single-machine database omits replication and distributed
   execution.
3. Read the starting points in `SOURCES.md` once and replace those that are clearly wrong. This is
   what lets a later session start without exploring again.
4. Set up a way to run the database: `run-database.md`. Start this early, because a build can take
   long: let it run in the background. A build uses the whole processor and slows the other
   sessions down, so give it half of the processors, for example with `-j`.
5. Run `python tools/check.py <id>`. Only the unwritten Overview may still be reported.

## 5. Commit, then write the topics

Write `index.html` first, then `source-map.html` and `query-journey.html`, which teach you the
code. Continue in the order of `TOPICS`, and write `core-ideas.html` last, because it links to the
others. Use `write-topic.md` for each.

When the topics exist, add two lists to the entry: `start`, the pages that a new reader needs first, and
`deep`, the mechanisms that a reader with experience looks for first. `lessons.md` describes both.
