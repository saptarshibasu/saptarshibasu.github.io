"""Gets and reads a database's source code, at the commit recorded in assets/databases.js.

Usage: python tools/source.py <id>                        print its folder, fetching it if missing
       python tools/source.py <id> find <regex> [path..]  search; at most 40 matches are printed
       python tools/source.py <id> files <path>           list files with their number of lines
       python tools/source.py <id> show <path> [80-160]   print lines, at most 200
       python tools/source.py <id> def <name> [path..]    print the definition of a function, class,
                                                          struct or enum with its comment, at most 80 lines
       python tools/source.py <id> doc <path> [80]        only the comments of a file, each block with
                                                          the line of code it describes
Several requests in one call, with + between them:  ... <id> def Foo src + show src/a.c 1-40
<id>/<repository> means one of the entry's "also" repositories.

The code is kept in <temporary folder>/database-sources, or in the folder named by the environment
variable DATABASE_SOURCES. It is a disposable copy: if it is deleted, the next call fetches it again.
Clones the owner has elsewhere are never used or changed. Needs only Python and git.
"""
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = Path(os.environ.get('DATABASE_SOURCES') or Path(tempfile.gettempdir()) / 'database-sources')

# git gives a hook the place of this repository in these. Passed on, they would make every git command
# below work in this repository instead of in the source folder.
for name in ('GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY', 'GIT_PREFIX'):
    os.environ.pop(name, None)

PRERELEASE = re.compile(r'alpha|beta|rc|dev|pre|preview|nightly|snapshot|canary|test|(?<![a-z])m\d', re.I)


def number(tag):
    return tuple(int(n) for n in re.findall(r'\d+', tag))


def stable(tags):
    """The tags that look like stable releases, newest last."""
    return sorted((t for t in tags if re.match(r'(v|[a-z]+[-_])?\d', t, re.I) and not PRERELEASE.search(t)),
                  key=number)


def plain(tag):
    """The version number in a tag: v1.2 or release-1.2 -> 1.2"""
    return re.sub(r'^[a-z]+[-_]?(?=\d)', '', tag, flags=re.I)


def entries():
    """id -> {name, repos: [(owner/name, commit), ...], planned, text}"""
    body = (ROOT / 'assets/databases.js').read_text(encoding='utf-8').partition('const DATABASES')[2]
    found = {}
    for text in re.split(r'\n  \{\n', body)[1:]:
        def field(key):
            m = re.search(rf"^\s*{key}: '((?:[^'\\]|\\.)*)'", text, re.M)
            return m[1].replace("\\'", "'") if m else ''
        also = re.search(r'\balso: \[(.*?\])\s*\]', text, re.S)
        planned = re.search(r'\bplanned: \[(.*?)\]', text, re.S)
        found[field('id')] = {
            'name': field('name'), 'text': text,
            'repos': [(field('repo'), field('source').rpartition('/tree/')[2])]
            + (re.findall(r"\['([^']+)', '([0-9a-f]{40})'\]", also[1]) if also else []),
            'planned': re.findall(r"'([\w-]+\.html)'", planned[1]) if planned else []}
    return found


def has(folder, commit):
    return folder.is_dir() and not subprocess.run(
        ['git', '-C', str(folder), 'cat-file', '-e', f'{commit}^{{commit}}'], capture_output=True).returncode


def fetch(repo, commit, files=False):
    """The folder holding this commit of owner/name, downloaded without history when needed.

    With files, its files are those of this commit, for a build. All other reading is from the commit
    itself, so sessions that need different commits can share the folder.
    """
    folder = SOURCES / repo.split('/')[-1]

    def git(*args):
        subprocess.run(['git', '-C', str(folder), '-c', 'core.longpaths=true',
                        '-c', 'advice.detachedHead=false', *args], check=True)
    if not has(folder, commit):
        folder.mkdir(parents=True, exist_ok=True)
        if not (folder / '.git').exists():
            git('init', '-q')
            git('remote', 'add', 'origin', f'https://github.com/{repo}')
        print(f'Fetching {repo} {commit[:10]} into {folder}', file=sys.stderr)
        git('fetch', '-q', '--depth', '1', 'origin', commit)
    if not files:
        return folder
    at = subprocess.run(['git', '-C', str(folder), 'rev-parse', 'HEAD'], capture_output=True).stdout.decode().strip()
    if at != commit:
        git('checkout', '-q', '--detach', commit)
    return folder


KIND = r'(class|struct|enum|union|trait|interface|impl|type|fn|func|function|def|void|record|object)'
COMMENT = re.compile(r'^\s*(///|//!|//|/\*|\*|#(?!include|define|if|endif|else|\[)|--|""")')


def definition(lines, at):
    """From the comment above line `at` to the end of its body, found by indentation."""
    top = at
    while top and (COMMENT.match(lines[top - 1]) or lines[top - 1].lstrip().startswith(('#[', '@', 'template'))):
        top -= 1
    depth = len(lines[at]) - len(lines[at].lstrip())
    end = at
    for n in range(at + 1, len(lines)):
        text = lines[n]
        if text.strip() and len(text) - len(text.lstrip()) <= depth:
            closes = re.match(r'\s*[)}\]]', text)
            if closes or text.strip() == '{' or re.match(r'\s*(where|public:|private:|protected:)', text):
                end = n
                if closes and '{' not in text:
                    break
                continue
            break
        end = n
        if n == at + 1 and lines[at].rstrip().endswith(';'):
            return top, at
    while end > at and not lines[end].strip():
        end -= 1
    return top, end


def main(args):
    if '+' in args:
        first, *more = ' '.join('\0' if a == '+' else a.replace(' ', '\1') for a in args).split('\0')
        parts = [[a.replace('\1', ' ') for a in part.split()] for part in (first, *more)]
        for n, part in enumerate(parts):
            part = part if not n else [parts[0][0], *part]
            print(f'== {" ".join(part[1:])}')
            main(part)
        return
    if not args or args[0] in ('-h', '--help'):
        sys.exit(__doc__)
    db, _, which = args[0].partition('/')
    known = entries()
    if db not in known:
        sys.exit(f'{db} is not in assets/databases.js. Known: {", ".join(known)}')
    repos = [r for r in known[db]['repos'] if not which or r[0].split('/')[-1] == which]
    if not repos:
        sys.exit(f'{db} has no repository named {which}.')
    repo, commit = repos[0]
    folder = fetch(repo, commit, files=len(args) == 1)

    def git(*a):
        out = subprocess.run(['git', '-C', str(folder), *a], capture_output=True)
        if out.returncode and out.stderr:
            sys.exit(out.stderr.decode('utf-8', 'replace').strip())
        return out.stdout.decode('utf-8', 'replace').splitlines()
    if len(args) == 1:
        return print(folder)
    action, rest = args[1], args[2:]
    if not rest or action not in ('find', 'files', 'show', 'def', 'doc'):
        sys.exit(__doc__)
    if action == 'find':
        lines = [x.partition(':')[2][:170] for x in git('grep', '-nIE', '-e', rest[0], commit, '--', *rest[1:])]
        print('\n'.join(lines[:40]) or 'no match')
        if len(lines) > 40:
            print(f'... {len(lines) - 40} more: narrow the pattern or give a path')
    elif action == 'def':
        name = re.escape(rest[0])
        found = git('grep', '-nE', '-e', rf'(^|[^A-Za-z_]){KIND}\b.*[^A-Za-z0-9_]{name}([^A-Za-z0-9_]|$)',
                    '-e', rf'^[A-Za-z].*[ :*&]{name}\(',
                    # a method inside a class
                    '-e', rf'^ +(@[A-Za-z]+ |public |protected |private |static |final |abstract )+[^=(]*[ >]{name}\(',
                    commit, '--', *rest[1:])
        found = [x.partition(':')[2].split(':', 2) for x in found]
        found = [f for f in found if not COMMENT.match(f[2]) and not re.match(r'\s*(return|use|import|typedef)\b', f[2])]
        # a body before a declaration, the exact name before a longer line, tests last
        found.sort(key=lambda f: ('test' in f[0].lower(), f[2].rstrip().endswith(';'), f[2].lstrip().startswith('impl'), len(f[2])))
        if not found:
            return print('no definition found: use find')
        path, line, _ = found[0]
        lines = git('show', f'{commit}:{path}')
        top, end = definition(lines, int(line) - 1)
        print(f'{path}:{top + 1}')
        body = [n for n in range(top, end + 1) if n < top + 30 or n >= int(line) - 1]  # not a very long comment
        print('\n'.join(f'{n + 1}\t{lines[n][:150]}' for n in body[:80]))
        if len(body) > 80:
            print(f'... to line {end + 1}: use show')
        if found[1:]:
            print('also: ' + ', '.join(f'{f[0]}:{f[1]}' for f in found[1:6]) + (' ...' if len(found) > 6 else ''))
    elif action == 'doc':
        lines, limit = git('show', f'{commit}:{rest[0]}'), int(rest[1]) if len(rest) > 1 else 80
        kept = []
        for n, text in enumerate(lines):
            is_comment = COMMENT.match(text)
            if is_comment or (n and COMMENT.match(lines[n - 1]) and text.strip()):
                kept.append(f'{n + 1}\t{text.strip()[:140]}')
        # leave out the licence: the first comment, up to a line that is no comment
        head = next((i for i in range(1, len(kept)) if int(kept[i].split('\t')[0]) != i + int(kept[0].split('\t')[0])
                     or not COMMENT.match(kept[i].split('\t')[1])), 0)
        if not re.search(r'licen[sc]e|copyright', ' '.join(kept[:head]), re.I):
            head = 0
        print('\n'.join(kept[head:head + limit]) or 'no comments')
        if len(kept) > head + limit:
            print(f'... {len(kept) - head - limit} more')
    elif action == 'files':
        lines = [x.partition(':')[2] for x in git('grep', '-cI', '', commit, '--', rest[0])]
        lines.sort(key=lambda x: -int(x.rpartition(':')[2]))
        print('\n'.join(lines[:60]) or 'no such folder')
        if len(lines) > 60:
            print(f'... {len(lines) - 60} smaller files')
    else:
        lines = git('show', f'{commit}:{rest[0]}')
        first, last = (list(map(int, re.findall(r'\d+', rest[1]))) * 2)[:2] if len(rest) > 1 else (1, 200)
        last = min(last, first + 199, len(lines))
        print('\n'.join(f'{n}\t{lines[n - 1]}' for n in range(first, last + 1)))
        if last < len(lines):
            print(f'... line {last} of {len(lines)}')


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
