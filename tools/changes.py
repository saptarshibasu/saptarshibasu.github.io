"""Shows what changed in a database's source since the commit its pages describe.

Usage: python tools/changes.py <id> [target]              which pages are affected, and by which commits
       python tools/changes.py <id> [target] <page.html>  the changed files and all commits of one page
       python tools/changes.py <id> [target] diff <path>  how one file or folder changed; 300 lines
         [first line]                                     at a time, starting at this one
       python tools/changes.py <id> <target> move [version]
         record the new commit everywhere and list the affected pages as still to check

target is a tag, a full commit, or "latest" for the newest commit of the main branch. Without it: the
newest stable release, or "latest" if there is none newer. After "move" and until every listed page is
checked, leave it out: the comparison is then from the old commit to the new one.
<id>/<repository> means one of the entry's "also" repositories; "move" is only for the main one.

The history is kept without file contents next to the folder of tools/source.py. Changes nothing in
this repository except with "move". Needs only Python and git.
"""
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from source import ROOT, SOURCES, entries, number, plain, stable  # noqa: E402

LEFT = '## Still to check after the move from '


def history(repo):
    """A bare copy with all commits and folders of the repository, brought up to date."""
    folder = SOURCES / (repo.split('/')[-1] + '-history')
    if folder.exists():
        args = ['-C', str(folder), 'fetch', '-q', '--prune', '--tags', '--force', 'origin', '+refs/heads/*:refs/heads/*']
    else:
        SOURCES.mkdir(parents=True, exist_ok=True)
        args = ['clone', '-q', '--bare', '--filter=blob:none', f'https://github.com/{repo}', str(folder)]
    if subprocess.run(['git', *args]).returncode:
        sys.exit(f'Cannot read the history of {repo}.')
    return folder


def sections(text, repo, main):
    """page -> the files SOURCES.md lists for it that are in this repository"""
    found = {}
    for page, body in re.findall(r'^## (\S+\.html)\n(.*?)(?=^## |\Z)', text, re.M | re.S):
        paths = re.findall(r'`(?:([\w.-]+):)?([\w.@+-]+(?:/[\w.@+-]+)*/?)`', body)
        found[page] = sorted({p.rstrip('/') for r, p in paths
                              if (r == repo or not r and main) and re.search(r'[/.]', p)})
    return found


def main(args):
    if not args or args[0] in ('-h', '--help'):
        sys.exit(__doc__)
    db, _, which = args[0].partition('/')
    known = entries()
    if db not in known:
        sys.exit(f'{db} is not in assets/databases.js. Known: {", ".join(known)}')
    repos = known[db]['repos']
    chosen = [r for r in repos if not which or r[0].split('/')[-1] == which]
    if not chosen:
        sys.exit(f'{db} has no repository named {which}.')
    (repo, old), rest = chosen[0], args[1:]
    main_repo = (repo, old) == repos[0]
    folder = history(repo)

    def git(*a, need=True, text=''):
        out = subprocess.run(['git', '-C', str(folder), *a], capture_output=True, input=text.encode())
        if out.returncode and need:
            sys.exit(out.stderr.decode('utf-8', 'replace').strip())
        return '' if out.returncode else out.stdout.decode('utf-8', 'replace').strip()

    sources_file = ROOT / db / 'SOURCES.md'
    sources = sources_file.read_text(encoding='utf-8')
    moved = re.search(re.escape(LEFT) + r'`([0-9a-f]{40})`', sources) if main_repo else None
    version = re.search(r"^\s*version: '([^']*)'", known[db]['text'], re.M)[1]
    target = rest.pop(0) if rest and rest[0] not in ('diff', 'move') and not rest[0].endswith('.html') else ''
    if moved and not target:
        old, target = moved[1], old
    elif not target:
        tags = [t for t in stable(git('tag').split()) if number(t) > number(version)] if main_repo else []
        target = tags[-1] if tags else 'latest'
    new = git('rev-parse', '--verify', '-q', ('HEAD' if target == 'latest' else target) + '^{commit}', need=False)
    if not new:
        sys.exit(f'{repo} has no {target}.')
    if not git('rev-parse', '--verify', '-q', old + '^{commit}', need=False):
        git('fetch', '-q', '--filter=blob:none', 'origin', old)

    changed = {}
    for line in git('diff', '--name-status', '--no-renames', old, new).splitlines():
        status, _, path = line.partition('\t')
        changed[path] = status
    pages = sections(sources, repo.split('/')[-1], main_repo)

    def under(paths):
        return [c for c in changed if any(c == p or c.startswith(p + '/') for p in paths)]

    def commits(paths):
        # paths go in as input: a command line has a length limit
        return git('log', '--no-merges', '--format=%h %cs %s', '--stdin',
                   text='\n'.join([f'{old}..{new}', '--', *paths]) + '\n').splitlines() if paths else []
    affected = {page: under(paths) for page, paths in pages.items() if under(paths)}

    if rest and rest[0] == 'move':
        return move(db, known[db]['text'], sources_file, sources, old, new, target, rest[1:], affected,
                    git('show', '-s', '--format=%cs', new), main_repo, moved)
    if rest and rest[0] == 'diff':
        if len(rest) < 2:
            sys.exit(__doc__)
        lines = git('diff', old, new, '--', rest[1]).splitlines()
        first = int(rest[2]) if len(rest) > 2 else 1
        print('\n'.join(x[:200] for x in lines[first - 1:first + 299]) or 'not changed')
        if len(lines) > first + 299:
            print(f'... line {first + 299} of {len(lines)}: go on with {first + 300}, or name a smaller path')
        return
    print(f'{repo}: {old[:10]} ({git("show", "-s", "--format=%cs", old)}) -> {new[:10]} '
          f'({git("show", "-s", "--format=%cs", new)}), {target}')
    if rest:
        if rest[0] not in pages:
            sys.exit(f'{rest[0]} has no section in {db}/SOURCES.md.')
        files = affected.get(rest[0], [])
        print('\n'.join(f'  {changed[f]} {f}' for f in files[:80]) or '  none of its files changed')
        if len(files) > 80:
            print(f'  ... {len(files) - 80} more')
        print('Commits:\n  ' + '\n  '.join(x[:150] for x in commits(files)[:80]) if files else '')
        return
    count = len(git('rev-list', '--no-merges', f'{old}..{new}').splitlines())
    print(f'{count} new commits, {len(changed)} files differ.')
    if not changed:
        return print('Nothing to update.')
    licences = [f for f in changed if re.fullmatch(r'(licen[cs]es?|copying|notice)([-_.][^/]*)?', f, re.I)]
    if licences:
        print(f'The licence files changed, read them: {", ".join(licences)}')
    print('\nPages whose source files changed:' if affected else '\nNo page is affected.')
    for page, files in affected.items():
        log = commits(files)
        print(f'  {page}: {len(files)} files, {len(log)} commits')
        for line in log[:3]:
            print(f'      {line[:120]}')
    print('Not affected: ' + (', '.join(p for p in pages if p not in affected) or 'none'))
    # what no page lists may still be new: a feature, an option, a new part
    listed = {f for files in affected.values() for f in files}
    seen = {line.split()[0] for line in commits(sorted(listed))}
    other = [x for x in git('log', '--no-merges', '--format=%h %cs %s', f'{old}..{new}').splitlines()
             if x.split()[0] not in seen]
    report = SOURCES / f'{db}-changes.txt'
    report.write_text('\n'.join(other) + '\n', encoding='utf-8')
    print(f'\n{len(other)} commits touch none of the listed files. They may add something no page covers.'
          f'\nSearch their subjects in {report}')
    added = {}
    for f, status in changed.items():
        if status == 'A' and f not in listed:
            added.setdefault('/'.join(f.split('/')[:-1][:4]) or '.', []).append(f)
    top = sorted(added.items(), key=lambda x: -len(x[1]))[:15]
    if top:
        print('New files outside them: ' + ', '.join(f'{d} ({len(f)})' for d, f in top))


def move(db, entry, sources_file, sources, old, new, target, rest, affected, date, main_repo, moved):
    if not main_repo:
        sys.exit('Change the commit of an "also" repository by hand in assets/databases.js and the pages.')
    if moved:
        sys.exit('The last move is not finished: python tools/status.py lists the pages left.')
    if old == new:
        sys.exit('The pages describe this commit already.')
    if not rest and not (stable([target]) and target != new):
        sys.exit('This is not a release tag: give the version the project uses for it as the last word.')
    version = rest[0] if rest else plain(target)
    registry_file = ROOT / 'assets/databases.js'
    fresh = re.sub(r"(\n\s*version: )'[^']*'", rf"\g<1>'{version}'", entry.replace(old, new), count=1)
    fresh = re.sub(r"(\n\s*date: )'[^']*'", rf"\g<1>'{date}'", fresh, count=1)
    registry = registry_file.read_text(encoding='utf-8')
    registry_file.write_text(registry.replace(entry, fresh), encoding='utf-8', newline='\n')
    for f in [*sources_file.parent.glob('*.html'), *sources_file.parent.glob('*.js')]:
        text = f.read_text(encoding='utf-8')
        if old in text:
            f.write_text(text.replace(old, new), encoding='utf-8', newline='\n')
    sources = re.sub(r'(?m)^(Repository: .*?, version )\S+, commit `[0-9a-f]{40}`',
                     rf'\g<1>{version}, commit `{new}`', sources.replace(old, new), count=1)
    left = f'{LEFT}`{old}`\n\nTake a page off this list when it agrees with the new commit. Delete the section at the end.\n\n'
    left += ''.join(f'- `{page}`\n' for page in affected if page != 'core-ideas.html')
    left += '- commits that touch no listed file\n- examples run again on the new version\n- `core-ideas.html`\n\n'
    at = sources.index('\n## ') + 1
    sources_file.write_text(sources[:at] + left + sources[at:], encoding='utf-8', newline='\n')
    print(f'{db} is recorded at {new[:10]}, version {version}. {len(affected)} pages have changed files.\n'
          f'Next: python tools/check.py {db}, then python tools/changes.py {db} <page.html> for each.')


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
