# Review and test

## Review

Try to disprove each new claim against the source, especially words like "all", "only", "never",
"always" and "one". Then look for missing cases (updates, rollback, bulk load, non-default
settings), undefined terms and repeated text. Fix what you find in your own new text.
Then run the page's examples as described in `run-database.md`.

## Test

1. Run `python tools/check.py <id>` and fix every error. It checks links and anchors, duplicate ids,
   that source paths exist at the recorded commit and are listed in `SOURCES.md`, that pages match
   the registry, the notice, and sizes. It cannot run scripts, so links that a script builds from
   pieces are not checked.
2. Run `python tools/layout.py <id> <page.html> ...` and fix every problem. It opens the pages at four
   widths, uses every control, and reports sideways scrolling, script errors, boxes that nothing
   fills, and weak contrast in both themes. Without page names it tests the whole database.
3. Look at each new page once, narrow and wide: is the diagram readable, does the text make sense?
4. After changing `assets/`, run both scripts without a database id: they then test every database.
   Try the tabs and the database switcher.

If there is no browser, say that steps 2 and 3 were not done.
