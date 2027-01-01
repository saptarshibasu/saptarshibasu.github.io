# Write the text

These rules are for every word that a reader of the site can see: paragraphs, headings, tables,
labels, buttons, and text in scripts. The footer and `disclaimer.html` are fixed: do not edit them.

## Rules

- Use common, short words. Use each word with one meaning.
- Use one name for each thing. Do not use synonyms for variety.
- Keep exact technical terms, code, identifiers, and quoted text.
- Use active voice and simple present, past, or future tense.
- Do not use contractions, semicolons, idioms, or phrasal verbs.
- Do not use "-ing" verb forms, except in technical terms.
- Do not put more than three nouns together.
- Keep articles and other necessary words.
- Instructions: imperative, one action per sentence, maximum 20 words.
  Put conditions before commands.
- Descriptions: maximum 25 words per sentence, one topic per
  paragraph, maximum six sentences per paragraph.
- Warnings: give the risk level, then the command, then the result.
- Use a vertical list for complex information.
- State uncertainty and its cause. Do not remove a necessary
  qualification to make a sentence shorter.

## How to apply them here

| Do not write | Write |
|---|---|
| Rows are looked up in the hash table | The join searches the hash table for each row |
| It works out the hash | It computes the hash |
| When memory runs out | If there is not enough memory |
| Skipping data | How the reader skips data |
| The filter is pushed down; the scan reads less | The scan gets the filter. It reads less data |
| "node", then "vertex", then "entity" | "node" each time |
| It may fail | It fails if the disk is full |

- Name the part that acts: the engine, the planner, the scan, a thread, the program. Use the
  passive only for a state ("the file is closed") or if the source does not show what acts.
- A table cell can be a phrase without a full stop. The other rules still apply to it.
- Use American spelling, as most source code does.
- A rewrite must not change a fact. Compare each "only", "never", "all", "can" and number with the
  old sentence. If they are different, read the source again.

## Introduce it before you use it

The reader knows programming and SQL. They do not know this database, and they cannot see its code. A sentence can be
correct, short and simple, and still not clear to them. Three rules:

1. **Use nothing that the page has not introduced**: a term, statement, setting, object or number. At its first use on
   the page, do one of these:
   - If a page of this site explains it, link to that section. Open the section first, to see that it does.
   - If not, explain it there in one to three sentences.
2. **Answer the next question of the reader in the same place.** Who does this? How do I do it? What changes for me?
3. **Leave only one way to read each sentence.** The reader must know which object you mean, whose it is, and at what moment
   this is true. The sentence can say it, or the text directly before it. A heading, a table cell or a button has less text
   before it, so it often must say it itself. Doubt these words first: it, its own, both, the same, other, earlier, copy,
   share, keep, change. Then find the line of code that does this, and use the word that matches it.

All three rules also apply to labels, table cells, steps of a figure, and text that a click shows.

| Not clear | What is missing | Clear |
|---|---|---|
| The program opened a second database with `ATTACH`. The version number does not show all changes there | What are `ATTACH` and the version number? | Link `ATTACH` to its section. Before this sentence, say what the version number counts |
| `interrupt()` sets a flag. A timeout does the same | Who calls it, if the thread waits? Which flag, which timeout? | Name the thread, the value and the part that reads it. Give the setting, its unit and one real statement |
| Data: a file on disk, or in memory | One of them, or both? | Say which one applies, and what decides it |
| The query uses its own copy | A copy of what, made when? The code copies only the settings | When the program makes the query, the engine copies the settings into it. It does not copy the tables |
| A table of changes, with the cell "does not change" | What does not change? | Name the object and its state: "the query still uses the old value" |

## Text that looks generated

Remove these. They give the reader no information:

- praise and emphasis: powerful, robust, seamless, elegant, simply, just, very, really
- an announcement of the next sentence: "it is important to note", "here is where it gets interesting"
- a contrast for effect: "not just X, but Y"
- three examples or three adjectives where one is sufficient
- a last sentence that repeats the paragraph
- a question that the text itself answers, or a drama such as "The price:"
- the same sentence pattern in every paragraph, and long dashes

## Check

Run `python tools/prose.py <id>/<page.html>`. Correct each finding. A "look" line can be correct:
decide with the rules. The git hook refuses a commit with findings. If a technical term causes a
finding, add the term to `TERMS` in `tools/prose.py`.

The script cannot find a thing that is used before its introduction, a sentence with two meanings, synonyms, two meanings of one word, or more than three nouns together. Read
the page with `python tools/prose.py --text <id>/<page.html>` and check these yourself.
