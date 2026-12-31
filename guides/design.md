# Change the look

Read this before you change `assets/style.css`, `assets/site.js`, `assets/theme.js`, `assets/front.js` or
`index.html`. The owner made these decisions. Keep them, unless the owner asks for something else.

## Colors

- **The reader gets color themes**, not a light and a dark mode. Each visit and each reload shows the next theme. It
  stays in its tab while the reader goes from page to page. A theme that the reader chooses stays in all tabs.
- **One green for each theme, the same on every page**: `--main` behind the strip of a figure, the main button and
  the selected item of a menu or list, and `--acc` for links. Do not give each page or group its own strip.
- **Only the headings and the menu groups have a color for each group** (`--tone`).
- **Amber marks what the reader selected** in a figure (`--hi`).
- **Calm, not glaring.** Soft backgrounds, no black text, no bright colors. White text only on a small area of
  `--main`. The contrast of all text is still 4.5 or more: `layout.py` measures it in every theme.
  Lines that carry a meaning (`--edge`) have 3 or more.
- **A list that the browser draws has the colors of the system.** Use `drop()` in `assets/site.js` for a list in the bar.

To add a theme, write its colors in `assets/style.css`, with the same names as the others, and add its name to `THEMES`
in `assets/theme.js`.

## Form

- **Panels are white and raised** on the soft background of the page, and a table is a panel too.
- **Small and few controls.** No counts of pages or sections, no reading times, no quizzes, no list that repeats the menu.
- **The breadcrumb has the levels and the names of the menu**, and nothing else.
- **A figure does not move** from step to step: the text and the picture have the height of their tallest step.
- **A click in a figure never scrolls the page**, also if the figure is higher than the window.
- **The menu does not move** after a click. It scrolls only if the item of the page is not in view.
- **The front page is simple**: a large title without a panel, one sentence, and the databases with version, commit
  and date. The grid is the default, and the browser keeps the view that the reader chooses. It must still work with many
  databases.
- **One font family**, IBM Plex, from `assets/fonts/`. It has no arrows and no check marks: the system draws them.
- Everything must also work when `index.html` is opened from disk, and on a phone of 320 px.

## Check

1. `python tools/layout.py` tests all pages, themes, menus, lists and what the browser remembers.
2. `python tools/layout.py --shot <temporary folder> --theme all <id> <page.html>` saves pictures in every theme, and
   `python tools/layout.py --shot <temporary folder> --theme all index.html` those of the front page. Look at them.
3. If you add a behavior that a reader can lose without an error, add its test to `tools/layout.html`.
