# Instructions for AI assistants

A static site explaining database internals with interactive diagrams. Plain HTML, CSS and
JavaScript, no build step, no third-party libraries, fonts or images. It must work on GitHub Pages
and opened from disk.

Read `README.md` for the folder layout, how to add a database, the licence check and the page rules.
This file says how to research, write, review and test the content.

## Research

- Work from a clone of the database's repository at one commit. Record its version and commit in
  `assets/databases.js`, and pin every source link to that commit.
- The source code is the authority. Documentation and comments can be out of date: when they
  disagree with the code, follow the code and say so on the page.
- Trace a claim to the code path that runs, not only to a declaration. A format or option that
  exists but is never used must not be described as what happens.
- Check defaults. An example statement must work with default settings, or say which setting to
  change. A test case in the repository is good evidence.
- Say what was not verified. Never guess a number, byte offset or limit.
- Never change the database's repository.

## What each topic must answer

Start from the matching page in `_template/`. `ladybugdb/` is the worked example.

| Page | Must answer |
|---|---|
| Overview | The "At a glance" facts, the data model on one small example, a reading order. |
| Query journey | For each stage of one query: what goes in, what comes out, which directory does it. |
| Source map | What each top-level module does, with source and doc links. |
| Core ideas | The few ideas that set this database apart, each with a diagram. |
| Storage | Which files exist and when. Does each hold several groups or tables? What is in a page, byte by byte where fixed? Where is one example record? What gets rewritten on change? Where are catalog and metadata, how are they encoded and when are they read? Compression against data types, and whether data can be processed without decompressing. Buffer manager. |
| Transactions | Who sees which row. Where versions and deleted flags live, in memory and on disk. What is logged and what is not. The commit point, and a crash at each step. |
| Query planning | How plans are searched and costed, join algorithms, execution model. |
| Indexes | Each index type, its layout on disk, upkeep on insert, update, delete, rollback and checkpoint, where definitions are recorded, and when a query uses it. |
| Contribute | Common change tasks, build and test commands, the test format, pull request rules. |

A database may add its own topics. Do not rename or drop the standard files; if a topic does not
apply, say why on its page.

## Diagrams and writing

- Draw what has a shape: file and page layouts, trees, before and after. Use one running example
  across pages.
- Interactive only when stepping or changing a value teaches something a picture cannot.
- Label every part of a diagram and explain its notation next to it.
- Short, plain sentences. Define a term where it first appears. No paragraph that repeats a
  diagram or table.
- Put information in the existing diagram rather than adding a section that restates it.

## Review before finishing

Try to disprove each new claim against the source, especially words like "all", "only", "never",
"always" and "one". Then check for missing cases (updates, rollback, bulk load, non-default
settings), undefined terms and repeated text. Report what was checked and what was not.

## Test

Serve the folder with `python -m http.server` and check every changed page:

- at about 375 px and 1100 px wide: no sideways scrolling, diagram text readable;
- in light and dark themes;
- every button and slider works, with no console errors;
- every local link and `#anchor` resolves, and every pinned source path exists at that commit;
- tabs and the database switcher still work.

## Publishing

- Unofficial notes only. Keep the footer, `disclaimer.html` and each `NOTICE.txt`.
- No personal names in pages, files or commit authors.
- This repository is public, including this file. Put nothing private in it.
- Commit or push only when the owner asks.
