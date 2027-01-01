# Write a page

A page explains one main idea with one figure in steps, and then gives all other facts in sections. Every page has
this form, and there is only one way to read it: nothing is closed or hidden, and there is no quiz. Follow
`write-topic.md` too: this guide says only what is different.

## Parts of the page, in this order

1. **The question** as the title, the same words in `<title>` and `<h1>`.
2. **The answer** in two or three sentences.
3. **The figure**: a `<section class="figure">` with an `<ol class="steps">`, one item for each step. The
   script shows one step at a time. Each step changes one thing, and its sentence says what changed and why. A step never asks the
   reader a question: `check.py` finds it.
4. **Why it works this way**: a few short paragraphs, also with the mistakes that readers often make.
5. **One section for each mechanism**: an `<h2>` directly in `<main>`, with the text, table or drawing below it. The
   heading names exactly what is inside. The last section or the text links to the source.

`assets/site.js` adds the menus, the list of sections, and the link to the next page. The menu of databases
opens the same topic in each database, so do not add links that compare two of them. Do not write how many
pages, sections or files there are, or how long a page takes to read.
Version, commit and date are the only facts about the pages themselves.

A reader with experience must see at once that a page goes further than its figure. Write each heading for a
reader who knows the subject: name the mechanism, such as "Selection vectors", and not only its effect. The
headings are also in the search and in the list "On this page". Under `deep` in the database's entry are the 5 to 8
mechanisms that such a reader looks for first, each with a link to its section. If such a reader searches for a
word that the pages do not use, add it to `ALSO_CALLED` in `assets/databases.js` with the word that they do use.

## Pages to search in

A reader opens some pages to find one thing: Core ideas, Source map and Contribute. They keep the question and the
short answer. The list, the search or the steps to follow come next. A figure is not necessary.

## Limits

- At most three new terms, and about 350 words before the first section on a mechanism.
- The first step makes sense before the reader clicks. Nothing moves until the reader asks for it.
- The figure and its text agree in every step and for every choice. Turn a control off until the step that
  invites the reader to use it.
- Never remove a fact to make a page short: move it to the section where it belongs. Use `tools/claims.py --lost`
  before the commit.
- Keep the `id` of a heading that other pages link to.
- Use each mark with one meaning, as the top of `assets/style.css` says.

## Build it

Load `assets/lesson.js` after `site.js`. In the script of the page:

- `steps(box, {names, draw})` returns `{picture, show}`. Fill `picture`, then call `show(0)`.
  `draw(i)` draws step `i`.
- `rulePlans(plans)` draws a plan before and after each rule of an optimizer. Use it for each figure in which a rule
  changes a plan. Mark every line that is different, and give for each change what the rule did and why. The comment
  in `assets/lesson.js` explains the fields.
- `names` are the labels of the Next button. Each says what comes next, such as "Next: commit".
- `<button class="term" data-means="...">` shows the meaning of a word below its paragraph.
- Drawings: `cells` with `cell` (`on`, `changed`, `free`), `panes`, `bars`, `tree`, `label`.

On an Overview, `<div id="map">` gets the path of a request. The menu lists all topics, so no page repeats them. The version,
commit and date come below the title by themselves.
