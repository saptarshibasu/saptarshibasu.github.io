"""Makes many small text changes in one call. Usage: python tools/edit.py <changes file>

The changes file, kept outside the repository:

    @@ guides/example.md
    old text
    =>
    new text
    --
    another old text
    =>
    its new text

Line breaks and repeated spaces in the old text do not matter, so it can be copied from printed text.
Each old text must occur exactly once. If one does not, nothing at all is changed. Needs only Python.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(source):
    texts, wrong, count = {}, [], 0
    for part in re.split(r'^@@ ', Path(source).read_text(encoding='utf-8'), flags=re.M)[1:]:
        name, _, body = part.partition('\n')
        path = (ROOT / name.strip()).resolve()
        if ROOT not in path.parents or not path.is_file():
            wrong.append(f'{name}: no such file here')
            continue
        text = texts.get(path) or path.read_text(encoding='utf-8')
        for change in re.split(r'^--\n', body, flags=re.M):
            if not change.strip():
                continue
            old, arrow, new = change.partition('\n=>\n')
            if not arrow and not change.endswith('\n=>'):
                wrong.append(f'{name}: no "=>" line after: {change.strip()[:60]}')
                continue
            rule = r'\s+'.join(re.escape(w) for w in old.split())
            found = len(re.findall(rule, text)) if rule else 0
            if found != 1:
                wrong.append(f'{name}: found {found} times: {old.strip()[:70]}')
                continue
            if new.strip():
                text = re.sub(rule, lambda m: new.strip('\n').lstrip(), text)
            else:    # take the empty line away as well
                text = re.sub(rf'^[ \t]*{rule}[ \t]*\n|{rule}', '', text, flags=re.M)
            count += 1
        texts[path] = text
    if wrong:
        sys.exit('Nothing changed.\n' + '\n'.join(wrong))
    for path, text in texts.items():
        path.write_text(text, encoding='utf-8', newline='\n')
    print(f'{count} changes in {len(texts)} files')


if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1].startswith('-'):
        sys.exit(__doc__)
    main(sys.argv[1])
