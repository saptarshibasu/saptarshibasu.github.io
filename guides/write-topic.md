# Write or change a topic

## 1. Load only this

For a new page, run `python tools/new_topic.py <id> <topic.html>`. It creates the page, takes it off
`planned`, adds its section to `SOURCES.md`, and prints items 2 and 3 below. (`index.html` exists
already.)

1. The database's entry in `assets/databases.js`: commit, `planned`, `parts`.
2. The topic's section in `guides/topics.md` (search for its file name).
3. The topic's section in `<id>/SOURCES.md`.
4. When changing a page: that page and its `.js` file. When writing a new one: its `_template/`
   page, and the finished page that `new_topic.py` names as an example of depth and form.
5. `<id>/data.js`, if it exists and the topic needs the running example.

Read the source only with `tools/source.py`. It reads the recorded commit and limits its output. Ask
for several things in one call:

```
python tools/source.py <id> find "<regex>" <folder> + def <name> <folder> + doc <file> 40
```

`def` prints one function or type with its comment. `doc` prints only the comments of a file: use it
first on a file that you do not know. Use `show <file> 80-160` when both are not enough.

## 2. Research

- Start at the files in `SOURCES.md`. They were found by name, so some will be wrong. If none fits,
  search for the "Look for" words in `topics.md`.
- Follow the code path that runs, not only a declaration. A format or option that exists but is
  never used must not be described as what happens.
- Documentation and comments can be out of date. When they disagree with the code, follow the code
  and say so on the page.
- Follow each thing through its whole life, not only the simplest path: created, changed, deleted,
  rolled back, loaded in bulk, reloaded after a restart. For a structure also ask: where is it on
  disk, byte by byte where fixed; where is its definition recorded; how does a query find it?
- Check defaults. An example statement must work with default settings, or say which setting to
  change. A test case in the repository is good evidence. A run is better: put the statements in
  `<id>/examples/<topic>.txt` and use `tools/run.py`, as in `run-database.md`.
- Note the file behind each fact as you go. Say what was not verified. Never guess a number, byte
  offset or limit.

## 3. Write

- Give the page the form that `lessons.md` describes: a question as the title, one figure, then one section
  for each mechanism. Keep the standard file name.
- Show it before telling it: a diagram or table first, then at most a short paragraph.
- Draw what has a shape: file and page layouts, trees, before and after. Label every part and
  explain its notation next to it. Use one running example across the database's pages.
- Interactive only when stepping or changing a value teaches something a picture cannot.
- Read `writing.md` first and follow it for every sentence, label and text in a script. Define a term
  where it first appears.
- Do not repeat a diagram in text, or another page: link to it. Put new facts in the existing
  diagram when they fit there.
- Write in your own words and draw your own diagrams. Never copy documentation text, figures,
  screenshots or logos. Keep code quotes short.
- Link claims to the source. Write `href="src:path/in/the/repository"`: `tools/links.py` puts in the
  address at the recorded commit.

**Size.** Keep a page and a script under about 12,000 characters and HTML lines near 100. Move a
script over 50 lines to `<page>.js`. Split a page with two subjects into parts named after the
topic, such as `indexes-hash.html`, and list them under `parts` in the database's entry; the first
part keeps the topic's own file name.

**Material specific to one kind of database**, such as graph path queries, goes inside the standard
topic it belongs to. Add a topic with `extra` (`[file, title, group, what it answers]`) only when
none fits.

**One design.** Every page uses `assets/style.css` and nothing else. `assets/theme.js` in `<head>` sets the
color theme, before the page is drawn. `assets/site.js` adds the menus, the search, the links
to the parts of the topic and the link to the next page. To change the look, change these files, not one page.
Colors come from the theme, which changes from visit to visit: use the variables of the style, never write a color in a
page, and never name one in the text. To add a theme, add its colors to `assets/style.css` and its name to
`assets/theme.js`. `check.py` and `layout.py` then test it.

**Building blocks.** Boxes: `card` (a tinted panel; a card that
starts with a table is drawn without one), `two` (side by side), `cells` / `cell`, `tree`, `file` (with
`tag` for a short label), `table`, `list` (choices, one per line). `box` is a label and never
clickable; anything clickable is a `button`.
Script helpers in `assets/site.js`: `$`, `el`, `only`, `choices(box, labels, onPick)`. Ids must be
unique on a page, including heading anchors. Take spacing, text sizes and colours from the top of
`assets/style.css`; add no new ones in a page. Wide tables scroll on phones; give a table of short
values `class="compact"` to stop that. Example data goes in `<id>/data.js`.

## 4. Record and check

1. In the page, put the question into `<title>` and `<h1>`, and complete the line below it. Then write a
   draft in a temporary folder: the content of `<main>`, then a line `@@script` and the
   script, if there is one. Run `python tools/page.py put <id> <topic.html> <draft>`. It builds the
   page, fills in the links, lists the linked files in `SOURCES.md`, runs every check and prints only
   what is wrong. Correct that with `tools/edit.py` and run `python tools/page.py check <id> <topic.html>`.
2. Add to the page's section of `SOURCES.md` the files that you used without a link.
3. Follow `review-and-test.md`, then commit.
4. Take the next topic, or stop. Report what was written, what was checked and what was not.
