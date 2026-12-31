# Move a database to a newer version

The Overview shows the commit the pages describe, and every footer shows the version. They come from
`version`, `source` and `date` in `assets/databases.js`, so one place changes them all. Update by the
difference between that commit and the new one. Do not write the pages again from the start.

1. **See what is new:** `python tools/changes.py <id>`. It compares with the newest stable release, or
   with the newest commit if there is no newer release. To choose, add a tag, a full commit or
   `latest`. Prefer a release unless the owner asks for the newest commits. If it says "Nothing to
   update", say so and stop.
2. **Check the licence** if the report says its files changed. Follow `add-database.md` for the notice.
3. **Move the commit:** `python tools/changes.py <id> <target> move`. For a target that is not a release
   tag, add the version the project uses for it. This changes the entry, all links and `SOURCES.md`,
   and writes the affected pages there under "Still to check". `python tools/status.py` shows that
   list, so the work can stop and go on in another session.
4. Run `python tools/check.py <id>`. For a file that moved or was deleted, find its new place and
   correct the link. Commit. Do not open the pull request before the list is empty: until then the pages
   claim a commit they were not checked against.
5. **For each page on the list:**
   - `python tools/changes.py <id> <page.html>` lists its changed files and commits. The subject of a
     commit often shows that it cannot matter, such as a test or a renamed variable.
   - `python tools/changes.py <id> diff <path>` shows how one file changed. Look for what the page
     states: names, defaults, limits, order, layouts, and "does not exist".
   - Correct the page as in `write-topic.md` and `review-and-test.md`. If nothing it states changed,
     leave the text. Take it off the list and commit.
6. **Commits that touch no listed file:** search their subjects in the file the report names, for
   `feat`, `add`, `support`, `remove`, `default` and `deprecate`. Something new may belong on a page,
   or make a `planned` or `omit` topic apply.
7. **Run the examples again** on the new version: build it, then `python tools/run.py <id> --check`. It
   prints only the results that changed. Correct the pages that state them, then save the new results
   with `--save`. Numbers, plans and messages can change without a change in the files a page lists.
8. Read `core-ideas.html` last, against the changed pages. Delete the "Still to check" section, and
   run `check.py`, `prose.py` and `layout.py` on the whole database.

A project that prepares releases on a branch of their own has commits there and on the main branch
with the same content. The tool lists a page only when its files really differ, but its list of
commits can name changes the old version had already.
