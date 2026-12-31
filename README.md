# Database internals

Interactive pages on how databases work inside, published at https://saptarshibasu.github.io.
Plain HTML, CSS and JavaScript: no build step.

```
index.html          landing page, lists the databases
assets/             shared styles, helpers, navigation
  databases.js      the topics, and the list of databases with their pages
  contents.js       titles and sections of all pages (tools/contents.py writes it)
  words.js          the words in them, for the search (the same script)
<id>/               one folder per database
  SOURCES.md        the source files behind each page
  data.js           example data used by its diagrams
assets/fonts/       the text font, with its licence
_template/          an empty page for each topic
guides/             how to add a database, write a topic, run it, review and update
tools/              scripts that set up, look for sources and check; Python only
```

A long topic is split into parts that share one topic: see `parts` in `assets/databases.js`.

## Add or change content

Start with `guides/add-database.md` for a new database, or `guides/write-topic.md` for one topic.
For a change to the look, start with `guides/design.md`.
AI assistants start with `AGENTS.md`: naming a database is enough. It works the same in Claude Code,
OpenAI Codex and Google Antigravity: `guides/assistants.md` has the settings for each. `python tools/source.py <id>`
fetches a database's source code into a temporary folder. `python tools/changes.py <id>`
lists what changed since the commit its pages describe. Turn on the check before each commit once
per clone: `git config core.hooksPath tools/hooks`.

## Work on several things at the same time

Open one chat session for each task and say what you want. Each session makes one branch, adds all its work to it
and checks it. Say "open the pull request" when you want one. Open `index.html` in the main folder to
see the work before you merge it. A second session at the same time gets its own folder, and the main folder shows one
of them: `python tools/branch.py show <branch>` shows another one. Read the request on GitHub and merge it there. The
checks run on GitHub too. `python tools/branch.py list` shows all work in progress, and
`python tools/branch.py clean` removes what is merged.

Pull requests are opened with the GitHub CLI. Install it once (`winget install --id GitHub.cli` on
Windows, `brew install gh` on macOS) and sign in with `gh auth login`.

## Check and preview

```
python tools/check.py
python tools/layout.py
python -m http.server 8000
```
