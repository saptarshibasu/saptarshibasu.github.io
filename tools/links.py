#!/usr/bin/env python3
"""Turn short source links into full ones and record them.

  python tools/links.py <id> [page.html ...]     default: every page of the database

In a page or its script, write href="src:path/in/the/repository". This script puts in the address at
the recorded commit, and adds each linked file to the page's section of <id>/SOURCES.md, taking the
CHANGE-ME line out. Safe to run again.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(db, pages):
    entry = (ROOT / 'assets/databases.js').read_text(encoding='utf-8').split(f"id: '{db}'")
    if len(entry) < 2:
        sys.exit(f'{db} is not in assets/databases.js')
    tree = re.search(r"source: '([^']+)'", entry[1]).group(1)
    blob = tree.replace('/tree/', '/blob/')
    book = ROOT / db / 'SOURCES.md'
    notes = book.read_text(encoding='utf-8')
    for page in pages or sorted(p.name for p in (ROOT / db).glob('*.html')):
        linked = []
        for file in (ROOT / db / page, ROOT / db / page.replace('.html', '.js')):
            if not file.exists():
                continue
            text = file.read_text(encoding='utf-8')
            # a last part without a dot is a folder
            new = re.sub(r'(?<=["\'`])src:([\w./-]+)', lambda m: f'{blob if "." in m[1].rsplit("/", 1)[-1] else tree}/{m[1]}', text)
            if new != text:
                file.write_text(new, encoding='utf-8', newline='\n')
            linked += re.findall(re.escape(tree).replace('/tree/', '/(?:blob|tree)/') + r'/([\w./-]+)', new)
        section = re.search(rf'^## {re.escape(page)}\n(.*?)(?=^## |\Z)', notes, re.M | re.S)
        if not section or not linked:
            continue
        body = re.sub(r'^CHANGE-ME.*\n?', '', section[1], flags=re.M).strip()
        missing = [p for p in dict.fromkeys(linked) if f'`{p}`' not in body]
        body = '\n'.join(filter(None, [body, *(f'- `{p}`' for p in missing)]))
        notes = notes[:section.start(1)] + f'\n{body}\n\n' + notes[section.end(1):]
        print(f'{db}/{page}: {len(missing)} files added to SOURCES.md')
    book.write_text(notes.rstrip() + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1].startswith('-'):
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
