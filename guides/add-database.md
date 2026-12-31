# Add a database

Do this once per database. It ends with every topic listed as planned and the Overview ready to
write. Then write the topics with `write-topic.md`.

## 1. Find the repository

- Look among the sibling folders first: `git -C ../<folder> remote get-url origin`.
- Otherwise search the web for the project's official site and follow its link to the repository.
  Check that the owner is the project itself, not a fork, a driver or a namesake.
- Ask the owner if two projects share the name, or if the repository is not clearly official.
- Stop and say so if the source is not public. This site is written from source code only.
- The scripts and links need GitHub. If the project lives elsewhere, use its official mirror there.
  If it has none, stop and tell the owner.
- Some databases keep the storage engine or the server in another repository (TiDB and TiKV). Set up
  the one that takes the query first, then add the others as in "Several repositories" below.

## 2. Run the setup script

```
python tools/new_db.py <id> <Name> <owner>/<repository> --summary "One sentence."
```

The `id` is the name in lower-case letters and digits, for example `duckdb`. The source goes in
`../<repository>`, next to this repository, never inside it.

- **The source is already there:** the script uses it as it is, at its current commit if that is
  published, or else the last published commit before it. If it says that a newer release exists,
  tell the owner which version you are describing and that they can ask for the newer one.
- **It is missing:** the script lists release tags and stops. Check on the project's release page
  which is the latest stable one, then run it again with `--tag <tag>`. It makes a shallow clone.
  Do not fetch submodules unless a topic needs them.

It creates the entry in `assets/databases.js`, the front-page link, `<id>/index.html`,
`<id>/SOURCES.md` with starting points for each topic, and a draft `<id>/NOTICE.txt`. If it stops
with an error it has written none of these, so correct the cause and run it again.

**A database already on this site has no source folder** (another computer, for example): fetch
exactly its recorded commit.

```
git init ../<name>
git -C ../<name> remote add origin https://github.com/<owner>/<name>
git -C ../<name> fetch --depth 1 origin <commit>
git -C ../<name> checkout --detach FETCH_HEAD
```

**Reading it.** The folder may have local changes or move to another commit later. Read at the
recorded commit, which works whatever is checked out:

```
git -C ../<name> grep -n "<text>" <commit> -- <directory>
git -C ../<name> show <commit>:<path>
```

Reading files directly is fine when `git -C ../<name> diff --stat <commit> -- <directory>` is empty.

**Several repositories.** Get each further one next to the first, in the same way, at the version
that belongs to the described release. List them in the database's entry with full commits:
`also: [['tikv/tikv', '<commit>']],`. In `SOURCES.md` put the repository's name before a path from
it: `tikv:src/storage/mod.rs`. `python tools/scout.py ../tikv` gives its starting points.

## 3. Check the licence

- Read the licence, any `NOTICE` or trademark policy, and the licence of the documentation, which
  can differ from the code's.
- Finish the draft `<id>/NOTICE.txt`: name the licence, keep what it requires, remove `CHANGE-ME`.
  Add the notices of further repositories.
- For source-available, copyleft or proprietary terms, tell the owner what may be quoted before
  writing. Never use leaked or confidential material.

## 4. Finish the entry

1. In `assets/databases.js`, check `version`, and say if it is a development version.
2. Move topics that do not apply from `planned` to `omit`. Decide by searching the source, not from
   memory: "nothing found by name" in `SOURCES.md` is a hint, not proof. A query engine without
   storage omits the storage topics; a single-machine database omits replication and distributed
   execution.
3. Read the starting points in `SOURCES.md` once and replace those that are clearly wrong. This is
   what lets a later session start without exploring again.
4. Set up a way to run the database: `run-database.md`.
5. Run `python tools/check.py <id>`. Only the unwritten Overview may still be reported.

## 5. Write the topics

Write `index.html` first, then `source-map.html` and `query-journey.html`, which teach you the
code. Continue in the order of `TOPICS`, and write `core-ideas.html` last, because it links to the
others. Use `write-topic.md` for each.
