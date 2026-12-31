"""Checks that the files are fit for a public repository that serves every database.

Usage: python tools/public.py       check.py runs it as well
It looks for the owner's name and email from the git settings, home folders and keys in all files, and
for the name of a documented database in guides, scripts, templates, hooks and skills.
"""
import re
import subprocess
import sys

if {'-h', '--help'} & set(sys.argv[1:]) and __name__ == '__main__':
    sys.exit(__doc__)

sys.dont_write_bytecode = True
from source import ROOT, entries  # noqa: E402

GENERIC = re.compile(r'^(guides/|\.github/|tools/|_template/|\.claude/|\.agents/|AGENTS\.md|CLAUDE\.md)')


def problems():
    def git(*args):
        return subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True).stdout.decode('utf-8', 'replace')
    private = [r'[A-Za-z]:[\\/]+Users[\\/]+\w', r'(?<![\w.])/(?:home|Users)/\w+/', r'BEGIN [A-Z ]*PRIVATE KEY', r'\bgh[pousr]_\w{30,}', r'\bAKIA[A-Z0-9]{16}\b']
    for key in ('user.name', 'user.email'):
        private += [re.escape(v) for v in git('config', '--get-all', key).splitlines() if len(v) > 3]
    private = re.compile('|'.join(private), re.I)
    known = entries()
    names = re.compile('|'.join(rf'\b{re.escape(n)}\b' for d, e in known.items() for n in (d, e['name'])), re.I) if known else None
    found = []
    for name in git('ls-files', '--cached', '--others', '--exclude-standard').splitlines():
        path = ROOT / name
        if not path.is_file():
            continue
        try:
            text = path.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            continue
        for n, line in enumerate(text.splitlines(), 1):
            m = private.search(line)
            if m:
                found.append(f'{name}:{n}: private text ({m[0][:12]}...)')
            m = names and GENERIC.match(name) and names.search(line)
            if m:
                found.append(f'{name}:{n}: names a database ({m[0]})')
    return found


if __name__ == '__main__':
    found = problems()
    print('\n'.join(found) or 'nothing private, no database named in the shared files')
    sys.exit(1 if found else 0)
