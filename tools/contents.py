"""Writes assets/contents.js, the title and the sections of every page, for the search and the front page,
and assets/words.js, the words inside each section, which only the search loads.

Usage: python tools/contents.py          write the file
       python tools/contents.py --check  exit code 1 if it is out of date
page.py and new_db.py run it, and check.py reports an old file. Do not edit the files by hand.
"""
import html
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / 'assets' / 'contents.js'
WORDS = ROOT / 'assets' / 'words.js'
# headings that every lesson has: no reader searches for them
COMMON = {'Why does it work this way?', 'Check yourself', 'In depth', 'Details'}


def plain(text):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', text)).split())


def terms(text):
    """The words of a piece of HTML. A cell or a line ends a word, but a part in bold does not."""
    text = re.sub(r'</?(?:b|i|em|strong|code|a|sub|sup)\b[^>]*>', '', text)
    text = html.unescape(re.sub(r'<[^>]+>', ' ', text)).lower().replace('c++', ' cpp ')
    return set(re.findall(r'[a-z][a-z0-9_]{2,}', text))


def contents():
    """For each page its title and sections, and next to them the words of each."""
    out, inside = {}, {}
    registry = (ROOT / 'assets' / 'databases.js').read_text(encoding='utf-8')
    for db in re.findall(r"^    id: '([\w-]+)'", registry, re.M):
        pages, inside[db] = {}, {}
        for path in sorted((ROOT / db).glob('*.html')):
            text = path.read_text(encoding='utf-8')
            title = re.search(r'<h1>(.*?)</h1>', text, re.S)
            row = [plain(title[1]) if title else path.stem]
            found = list(re.finditer(r'<h2(?: id="([^"]+)")?[^>]*>(.*?)</h2>|<details(?: id="([^"]+)")?[^>]*>\s*<summary>(.*?)</summary>', text, re.S))
            main = re.search(r'<main>(.*)</main>', text, re.S)
            end = main.end() if main else len(text)
            words = [terms(text[main.start() if main else 0:found[0].start() if found else end])]
            script = path.with_suffix('.js')
            code = (script.read_text(encoding='utf-8') if script.exists() else '') + text[end:]
            # the sentences that the page's script writes: strings with a space in them
            for part in re.findall(r"'([^'\n]* [^'\n]*)'|\"([^\"\n]* [^\"\n]*)\"|`([^`]* [^`]*)`", code):
                words[0] |= terms(re.sub(r'\$\{[^}]*\}', ' ', ''.join(part)))
            for m, following in zip(found, [*found[1:], None]):
                name, own = plain(m[2] or m[4]), m[1] or m[3]
                body = terms(text[m.end():following.start() if following else end])
                if name in COMMON:
                    words[0] |= body
                else:
                    row.append([name, own] if own else name)
                    words.append(body)
            pages[path.name], inside[db][path.name] = row, words
        out[db] = pages
    return out, inside


def files(db):
    """How many different source files the pages of a database link to."""
    found = set()
    for path in [*(ROOT / db).glob('*.html'), *(ROOT / db).glob('*.js')]:
        found |= set(re.findall(r'github\.com/([^/"]+/[^/"]+/blob/[0-9a-f]{40}/[^"#\'`\s]+)', path.read_text(encoding='utf-8')))
    return len(found)


def words_text(inside):
    every = [w for pages in inside.values() for rows in pages.values() for w in rows]
    count = Counter(w for words in every for w in words)
    common = {w for w, n in count.items() if n > len(every) / 2}  # such as "the": no help in a search
    rows = [f'  {json.dumps(db)}: {{\n' + ',\n'.join(f'    {json.dumps(f)}: ' + json.dumps([' '.join(sorted(w - common)) for w in rows])
                                                    for f, rows in pages.items()) + '\n  }' for db, pages in inside.items()]
    return ('// Written by tools/contents.py. The words of each page before its sections, then of each section in contents.js.\n'
            'const WORDS = {\n' + ',\n'.join(rows) + '\n};\n')


def text():
    """The two files."""
    data, inside = contents()
    rows = []
    for db, pages in data.items():
        lines = ',\n'.join(f'    {json.dumps(f)}: {json.dumps(row, ensure_ascii=False)}' for f, row in pages.items())
        rows.append(f'  {json.dumps(db)}: {{\n{lines}\n  }}')
    counts = ', '.join(f'{json.dumps(db)}: {files(db)}' for db in data)
    return {WORDS: words_text(inside), FILE: (
            '// Written by tools/contents.py. For each page: its title, then its sections as a name or [name, id].\n'
            'const CONTENTS = {\n' + ',\n'.join(rows) + '\n};\n'
            f'// how many source files the pages link to\nconst SOURCE_FILES = {{{counts}}};\n')}


def old():
    return [f.name for f, new in text().items() if not f.exists() or f.read_text(encoding='utf-8') != new]


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] != '--check':
        sys.exit(__doc__)
    if '--check' in sys.argv:
        if old():
            sys.exit(f'Out of date in assets/: {", ".join(old())}. Run python tools/contents.py')
    else:
        for file, new in text().items():
            file.write_text(new, encoding='utf-8', newline='\n')
