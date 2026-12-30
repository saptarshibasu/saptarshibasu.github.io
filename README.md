# Database internals

Interactive pages on how databases work inside, published at https://saptarshibasu.github.io.
Plain HTML, CSS and JavaScript: no build step.

```
index.html          landing page, lists the databases
assets/             shared styles, helpers, navigation
  databases.js      the list of databases and their pages
ladybugdb/          one folder per database
  data.js           example data used by its diagrams
_template/          the standard pages, empty, for a new database
```

## Add a database

1. Copy `_template/` to a folder named after the database, for example `duckdb/`.
2. In each page, set `data-db` to the folder name and replace `CHANGE-ME`.
3. Add an entry to `assets/databases.js`: `id` (folder name), `name`, `repo` (GitHub owner/name,
   optional), `summary` (shown if GitHub cannot be read), `version`, `source` link, and
   `pages: TOPICS`.
4. Replace each dashed `todo` box with content. A database may add its own pages to `pages`.

## Licence check, before adding a database

- Read its licence, any `NOTICE` or trademark policy, and the licence of its documentation, which
  can differ from the code's.
- Put the required notice in `<folder>/NOTICE.txt`. The footer and disclaimer page link to it.
- Write in your own words and draw your own diagrams. Do not copy documentation text, figures,
  screenshots or logos.
- Keep code quotes short. For source-available, copyleft or proprietary software, check what may be
  quoted before writing. Never use leaked or confidential material.

## Page rules

- Keep the standard file names and the "At a glance" rows, so databases can be compared.
- Show it before telling it: a diagram or table first, then at most a short paragraph.
- One idea per paragraph. Explain a term where it first appears.
- State only what was checked in the source, and link to it at a fixed commit.

## Building blocks

- Boxes: `card`, `two` (side by side), `cells` / `cell`, `tree`, `file`, `table`.
- Script helpers (`assets/site.js`): `$`, `el`, `choices(box, labels, onPick)` for step-through buttons.
- Keep a database's example data in its own `data.js`.

## Preview locally

```
python -m http.server 8000
```
