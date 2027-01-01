# Review and test

## Review

Do this for every topic before calling it finished, without being asked. Run
`python tools/claims.py <id>/<page.html>`: it lists the sentences to doubt, so you need not print the
page. Try to disprove each one:

1. **Absolute words.** For each "all", "only", "never", "always", "one", "every" and "until", find the
   code that could make it false. This is the most common mistake.
2. **The other paths.** Does the claim still hold for a bulk load, an update, a delete, a rollback, an
   open reader, an empty table, and with the setting off?
3. **Reached or only declared.** For each format, option or operator described, find the caller that
   uses it. Is it on by default?
4. **Order and lifetime.** What happens first, and when exactly is a file or structure removed?
5. **Agreement.** Do two places on the page, or two pages, say different things or use a word in two
   senses? Do the diagram, its labels and the text agree?
6. **Names and introductions.** Are the project's own technical names used? Read the page from the top: apply the
   rules of "Introduce it before you use it" in `writing.md` to each sentence, and open each link that replaces an explanation.
7. **Relations.** Run `python tools/claims.py --relations <id>/<page.html>`. It lists each sentence that says how one
   thing relates to another: holds, copies, shares, is the same. Find the code and answer three questions. What exactly
   is stored, copied or linked? Why does the reader need to know it? What could a reader who knows only this page
   conclude that is false? If the page does not give these answers, rewrite the sentence. Then ask the same questions
   about the new sentence.
8. **Gaps.** Is every question of the topic in `topics.md` answered, with a picture where there is a
   layout or a sequence? Say on the page what does not exist in this database.
9. **Examples.** `python tools/run.py <id> <topic>` prints the real results. Compare them with the
   page. Compile code samples too.
10. **Failure.** Make a statement fail halfway and look at what is left: files, rows, locks. Do not
   trust a comment that says it cleans up.
11. **Language.** Read each sentence against `writing.md`: one name for each thing, one meaning for each
    word, no text that looks generated. After a rewrite, run `python tools/claims.py --lost`: it lists
    numbers, code terms and words such as "only" that are no longer there.

Fix what you find in your own new text.

## Test

1. `python tools/page.py check <id> <page.html ...> --shot <temporary folder>` runs the checks of
   links, source paths, sizes, language and layout, and saves pictures. Correct every line it prints.
   Links that a script builds from pieces are not checked: open one yourself.
2. Look at one picture of each new page. Is the diagram readable, does the text make sense? Do not
   start a server or drive a browser by hand for this.
3. After changing `assets/`, follow the last part of `design.md` too, and run `check.py`, `prose.py` and `layout.py` without an id: they then test
   every database.

If there is no browser, say that layout and pictures were not checked.
