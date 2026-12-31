# Review and test

## Review

Do this for every topic before calling it finished, without being asked. Try to disprove the page:

1. **Absolute words.** For each "all", "only", "never", "always", "one", "every" and "until", find the
   code that could make it false. This is the most common mistake.
2. **The other paths.** Does the claim still hold for a bulk load, an update, a delete, a rollback, an
   open reader, an empty table, and with the setting off?
3. **Reached or only declared.** For each format, option or operator described, find the caller that
   uses it. Is it on by default?
4. **Order and lifetime.** What happens first, and when exactly is a file or structure removed?
5. **Agreement.** Do two places on the page, or two pages, say different things or use a word in two
   senses? Do the diagram, its labels and the text agree?
6. **Names.** Are the project's own technical names used, and each explained where it first appears?
7. **Gaps.** Is every question of the topic in `topics.md` answered, with a picture where there is a
   layout or a sequence? Say on the page what does not exist in this database.
8. **Examples.** Run them, as described in `run-database.md`. Compile code samples too.
9. **Failure.** Make a statement fail halfway and look at what is left: files, rows, locks. Do not
   trust a comment that says it cleans up.

10. **Language.** Read each sentence against `writing.md`: one name for each thing, one meaning for each
    word, no text that looks generated. Did a shorter sentence lose a condition?

Fix what you find in your own new text.

## Test

1. Run `python tools/check.py <id>` and fix every error. It checks links and anchors, duplicate ids,
   that source paths exist at the recorded commit and are listed in `SOURCES.md`, that pages match
   the registry, the notice, and sizes. It cannot run scripts, so links that a script builds from
   pieces are not checked.
2. Run `python tools/prose.py <id>/<page.html>` and correct every finding.
3. Run `python tools/layout.py <id> <page.html> ...` and fix every problem. It opens the pages at four
   widths, uses every control, and reports sideways scrolling, script errors, boxes that nothing
   fills, and weak contrast in both themes. Without page names it tests the whole database.
4. Look at each new page once: `python tools/layout.py --shot <temporary folder> <id> <page.html>`
   saves pictures of it, wide and narrow. Is the diagram readable, does the text make sense? Do not
   start a server or drive a browser by hand for this.
5. After changing `assets/`, run both scripts without a database id: they then test every database.
   Try the tabs and the database switcher.

If there is no browser, say that steps 3 and 4 were not done.
