# Write a lesson

A lesson is a page for a reader who is new to the subject. It has one main idea, one figure with steps,
and all other facts in closed boxes. The lessons of a database are listed in order under `start` in its
entry in `assets/databases.js`, each with the question that it answers. Follow `write-topic.md` too:
this guide says only what is different.

## Parts of the page, in this order

1. **The question** as the title, the same words in `<title>`, `<h1>` and `start`. Below it, in
   `<p class="meta">`: the time to read, the lesson that the reader needs first, and a link to the details.
2. **The answer** in two or three sentences.
3. **The figure**: a `<section class="figure">` with an `<ol class="steps">`, one item for each step. The
   script shows one step at a time. Each step changes one thing, and its sentence says what changed.
4. **Why it works this way**: at most three short paragraphs.
5. **Check yourself**: two questions. Each answer, right or wrong, gives the reason.
6. **Details**: every other fact, in `<details>` boxes directly in `<main>`. The label says exactly what is
   inside, so that a reader can decide. The last box or the text links to the source.

`assets/lesson.js` adds the menus and the link to the next lesson.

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
- Use each mark with one meaning, as the top of `assets/lesson.css` says. A cell with data has square
  corners. A button has round corners.

## Build it

Give `<html>` `class="lesson"`, load `assets/lesson.css` in place of `style.css`, and load
`assets/lesson.js` after `site.js`. In the script of the page:

- `steps(box, {names, guess, draw})` returns `{picture, show}`. Fill `picture`, then call `show(0)`.
  `draw(i)` draws step `i`.
- `ask(box, [[answer, reason, right], ...])` makes one question.
- `<button class="term" data-means="...">` shows the meaning of a word below its paragraph.
- Drawings: `cells` with `cell` (`on`, `changed`, `free`), `panes`, `bars`, `tree`, `label`.

On an Overview, `<p id="basis">` gets the version and commit, `<div id="map">` the path of a request, and
`<div id="mapTopics">` all topics.
