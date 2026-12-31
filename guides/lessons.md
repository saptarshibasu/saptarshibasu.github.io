# Write a lesson

A lesson is a page for a reader who is new to the subject. It has one main idea, one figure with steps,
and all other facts in closed boxes. Every page has this form. The few that a new reader needs first are
listed in order under `start` in the database's entry in `assets/databases.js`, each with its question.
The menu of all topics keeps the standard names. Follow `write-topic.md` too:
this guide says only what is different.

## Parts of the page, in this order

1. **The question** as the title, the same words in `<title>` and `<h1>`, and in `start` if it is there. Below it, in
   `<p class="meta">`: the time to read, the lesson that the reader needs first, and a link to the details.
2. **The answer** in two or three sentences.
3. **The figure**: a `<section class="figure">` with an `<ol class="steps">`, one item for each step. The
   script shows one step at a time. Each step changes one thing, and its sentence says what changed.
4. **Why it works this way**: at most three short paragraphs.
5. **Check yourself**: two questions. Each answer, right or wrong, gives the reason.
6. **In depth** (`<h2 id="details">`): every other fact, in `<details>` boxes directly in `<main>`. The label says exactly what is
   inside, so that a reader can decide. The last box or the text links to the source.

`assets/site.js` adds the menus, the list of sections, the number of sections and source files, and the links
to the next page and to the same topic of another database.

## Two ways to read

A reader with experience must see at once that a page goes further than its figure. A switch below the title
changes how every page opens:

- **Guided**: the figure and the questions are open, and the boxes are closed.
- **In depth**: all boxes are open, and "Check yourself" is hidden.

The page thus must make sense in both. Write each label for a reader who knows the subject: name the
mechanism, such as "Selection vectors", and not only its effect. The labels are also in the search and in the
list "On this page". Under `deep` in the database's entry are the 5 to 8 mechanisms that such a reader looks
for first, each with a link to its box. If such a reader searches for a word that the pages do not use, add it
to `ALSO_CALLED` in `assets/databases.js` with the word that they do use.

## Pages to search in

A reader opens some pages to find one thing: Core ideas, Source map and Contribute. They keep the question,
the line below it and the short answer. The list, the search or the steps to follow come next and stay
visible. A figure and the questions are not necessary. Only the facts that few readers need go in boxes.

## Limits

- At most three new terms, and about 350 words before the details.
- The first step makes sense before the reader clicks. Nothing moves until the reader asks for it.
- In one step, ask the reader to guess before the figure shows the result (`guess` in `steps`). Choose a
  question whose wrong answers are common mistakes. While the figure asks, it must not show the answer, also
  not by a color, and no control may change what the question is about.
- The figure and its text agree in every step and for every choice. Turn a control off until the step that
  invites the reader to use it.
- Never remove a fact to make a page short: move it to a box. Use `tools/claims.py --lost` before the
  commit.
- Keep the `id` of a heading that other pages link to: put it on the box or on a part of it. A link opens
  the box.
- Use each mark with one meaning, as the top of `assets/style.css` says.

## Build it

A lesson has the same style and menus as every other page. Load `assets/lesson.js` after `site.js`. In the script of the page:

- `steps(box, {names, guess, draw})` returns `{picture, show}`. Fill `picture`, then call `show(0)`.
  `draw(i)` draws step `i`.
- `ask(box, [[answer, reason, right], ...])` makes one question.
- `<button class="term" data-means="...">` shows the meaning of a word below its paragraph.
- Drawings: `cells` with `cell` (`on`, `changed`, `free`), `panes`, `bars`, `tree`, `label`.

On an Overview, `<p id="basis">` gets the version and commit, `<div id="map">` the path of a request, and
`<div id="mapTopics">` all topics.
