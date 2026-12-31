"""Gets and reads a database's source code, at the commit recorded in assets/databases.js.

Usage: python tools/source.py <id>                        print its folder, fetching it if missing
       python tools/source.py <id> find <regex> [path..]  search; at most 40 matches are printed
       python tools/source.py <id> files <path>           list files with their number of lines
       python tools/source.py <id> show <path> [80-160]   print lines, at most 200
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


def fetch(repo, commit):
    """The folder holding this commit of owner/name, downloaded without history when needed."""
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
    # builds use the files, so they must be those of this commit
    at = subprocess.run(['git', '-C', str(folder), 'rev-parse', 'HEAD'], capture_output=True).stdout.decode().strip()
    if at != commit:
        git('checkout', '-q', '--detach', commit)
    return folder


def main(args):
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
    folder = fetch(repo, commit)

    def git(*a):
        out = subprocess.run(['git', '-C', str(folder), *a], capture_output=True)
        if out.returncode and out.stderr:
            sys.exit(out.stderr.decode('utf-8', 'replace').strip())
        return out.stdout.decode('utf-8', 'replace').splitlines()
    if len(args) == 1:
        return print(folder)
    action, rest = args[1], args[2:]
    if not rest or action not in ('find', 'files', 'show'):
        sys.exit(__doc__)
    if action == 'find':
        lines = [x.partition(':')[2][:170] for x in git('grep', '-nIE', '-e', rest[0], commit, '--', *rest[1:])]
        print('\n'.join(lines[:40]) or 'no match')
        if len(lines) > 40:
            print(f'... {len(lines) - 40} more: narrow the pattern or give a path')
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
