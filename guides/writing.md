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
- A new name can be necessary for a technical term. Explain it at its first use.
- Use American spelling, as most source code does.
- A rewrite must not change a fact. Compare each "only", "never", "all", "can" and number with the
  old sentence. If they are different, read the source again.

## Write for a reader who cannot see the code

A sentence can be correct, short and simple, and still not clear. This occurs if it is a note for a person who
knows the code. For each sentence, ask what such a reader asks next, and answer it there:

| Not clear | The reader asks | Write |
|---|---|---|
| `interrupt()` sets a flag | Who calls it, if the thread waits for the query? Which flag? | Name the thread that calls it, the value that changes, and the part that reads the value |
| A timeout does the same | Which timeout? How do I set it? | Give the setting, its unit, its default and one example statement |
| Connection: one session | What is a session? When are two queries in the same one? | Explain the term, then say how to know it |
| They share some things that you can expect to be private | Which things? What occurs to me? | Name one thing, and what the other connections see after a change |
| a file on disk, or in memory | One of them, or both? | Say which one applies, and what decides it |
| Set with `CALL name=value` | Is this an exact command? | A real statement with a real value |
| Two forms: A and B | What is different? Which one do I use? | One small example in both forms, and when to use each |

- Explain each term on the page that uses it, also if another page explains it. One sentence with a link is sufficient.
- A label in a drawing or a table follows the same rule. If it needs a sentence, put the sentence below it.
- This makes a page longer. Clear text is more important than short text.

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

The script cannot find a sentence that is correct but not clear: use the questions above.
It also cannot find synonyms, two meanings of one word, or more than three nouns together. Read
the page with `python tools/prose.py --text <id>/<page.html>` and check these yourself.
