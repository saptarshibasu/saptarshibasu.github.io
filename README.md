# Database internals

Interactive pages on how databases work inside, published at https://saptarshibasu.github.io.
Plain HTML, CSS and JavaScript: no build step.

```
index.html          landing page, lists the databases
assets/             shared styles, helpers, navigation
  databases.js      the topics, and the list of databases with their pages
<id>/               one folder per database
  SOURCES.md        the source files behind each page
  data.js           example data used by its diagrams
_template/          an empty page for each topic
guides/             how to add a database, write a topic, run it, review and update
tools/              scripts that set up, look for sources and check; Python only
```

A long topic is split into parts that share one tab: see `parts` in `assets/databases.js`.

## Add or change content

Start with `guides/add-database.md` for a new database, or `guides/write-topic.md` for one topic.
AI assistants start with `AGENTS.md`: naming a database is enough. `python tools/source.py <id>`
fetches a database's source code into a temporary folder. `python tools/changes.py <id>`
lists what changed since the commit its pages describe. Turn on the check before each commit once
per clone: `git config core.hooksPath tools/hooks`.

## Check and preview

```
python tools/check.py
python tools/layout.py
python -m http.server 8000
```
