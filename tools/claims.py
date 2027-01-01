"""Lists what to doubt in a page, so that a review reads sentences and not whole pages.

Usage: python tools/claims.py <id>/<page.html>          sentences with an absolute word, a number or a default
       python tools/claims.py --relations <id>[/<page.html>] ...
                                                        sentences that say how one thing relates to another,
                                                        such as "holds", "copies", "the same". An id: all its pages
       python tools/claims.py --lost [<id>/<page.html>]  what an uncommitted change to the text lost:
                                                        numbers, code terms, and words such as "only"
Changes nothing. Needs only Python and git.
"""
import re
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

sys.dont_write_bytecode = True
from prose import ROOT, blocks, sentences  # noqa: E402

STRONG = re.compile(r'\b(all|only|never|always|every|none|no|exactly|until|unless|cannot|default)\b', re.I)
RELATION = re.compile(r'\b(holds?|has its own|have their own|its own|cop(y|ies)|shares?|shared|keeps?|same(?! time| way)|belongs?|contains?|'
                      r'consists?|owns?|stores?|refers?|points to|pointer|link to|knows?|uses? (it|them)|is a list|private)\b', re.I)
LIMITS = ('only', 'never', 'always', 'unless', 'except', 'until', 'at most', 'at least', 'up to')


def files(page):
    path = ROOT / page
    script = path.with_suffix('.js')
    return [path] + ([script] if path.suffix == '.html' and script.exists() else [])


def plain(text):
    return text.replace('\x01', '`').replace('\x02', '`')


def facts(html):
    text = re.sub(r'<(?!/?code)[^>]*>', ' ', html)
    found = re.findall(r'<code>.*?</code>|\d[\d,.]*\d|\d', text, re.S)
    return Counter(re.sub(r'\s+', ' ', re.sub('</?code>', '`', f)) for f in found)


def claims(page, doubt):
    for path in files(page):
        for line, text in blocks(path):
            for s in sentences(text):
                if len(s.split()) > 4 and doubt(s):
                    print(f'{path.name}:{line}: {plain(s)}')


def strong(s):
    return STRONG.search(s) or re.search(r'\d', re.sub(r'\x01.*?\x02', '', s))


def pages_of(name):
    return [name] if '/' in name else sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / name).glob('*.html'))


def lost(pages):
    if not pages:
        out = subprocess.run(['git', '-C', str(ROOT), 'diff', 'HEAD', '--name-only', '--diff-filter=M'], capture_output=True)
        pages = [p for p in out.stdout.decode().split() if re.match(r'[a-z][a-z0-9]*/[\w-]+\.(html|js)$', p) and not p.startswith('assets/')]
    for page in pages:
        path = ROOT / page
        old = subprocess.run(['git', '-C', str(ROOT), 'show', f'HEAD:{page}'], capture_output=True).stdout.decode('utf-8')
        new = path.read_text(encoding='utf-8')
        gone = [k for k in facts(old) if k not in facts(new)]
        if gone:
            print(f'{page}: no longer there: {", ".join(gone)}')
        with tempfile.TemporaryDirectory() as folder:
            copy = Path(folder) / path.name
            copy.write_text(old, encoding='utf-8')
            before, after = blocks(copy), blocks(path)
        if len(before) != len(after):
            kept = {t for _, t in after}
            for _, t in before:
                if t not in kept and any(re.search(rf'\b{w}\b', t, re.I) for w in LIMITS):
                    print(f'{page}: changed or removed: {plain(t)[:300]}')
            continue
        for (_, a), (line, b) in zip(before, after):
            words = [w for w in LIMITS if len(re.findall(rf'\b{w}\b', a, re.I)) > len(re.findall(rf'\b{w}\b', b, re.I))]
            if words:
                print(f'{page}:{line}: lost {", ".join(words)}\n  - {plain(a)[:300]}\n  + {plain(b)[:300]}')


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) < 2 or sys.argv[1] in ('-h', '--help'):
        sys.exit(__doc__)
    if sys.argv[1] == '--lost':
        lost(sys.argv[2:])
    elif sys.argv[1] == '--relations':
        for name in sys.argv[2:]:
            for page in pages_of(name):
                claims(page, RELATION.search)
    else:
        for name in sys.argv[1:]:
            claims(name, strong)
