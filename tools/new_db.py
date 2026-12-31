"""Adds a database to the site: source folder, registry entry, Overview, SOURCES.md, draft notice.

Usage: python tools/new_db.py <id> <Name> <owner/repository> --summary "One sentence."
           [--tag <release tag>] [--omit topic.html,topic.html]

The source belongs in ../<repository>. If it is there, it is used as it is and never changed. If
it is missing, the first run only names the latest stable release; run again with --tag to clone it.
What is left to do by hand is printed at the end. Needs only Python and git.
"""
import argparse
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from scout import ROOT, git, scout, topics  # noqa: E402

PRERELEASE = re.compile(r'alpha|beta|rc|dev|pre|preview|nightly|snapshot|canary|test|(?<![a-z])m\d', re.I)


def ask(folder, *args):
    """Like git(), but an empty answer when git fails."""
    out = subprocess.run(['git', '-C', str(folder), *args], capture_output=True)
    return '' if out.returncode else out.stdout.decode('utf-8', 'replace').strip()


def remote_tags(url):
    out = subprocess.run(['git', 'ls-remote', '--tags', url], capture_output=True)
    if out.returncode:
        sys.exit(f'Cannot read {url}: {out.stderr.decode().strip()}')
    tags = {}
    for line in out.stdout.decode().splitlines():
        commit, ref = line.split('\t')
        # "tag^{}" comes after "tag" and names the commit behind an annotated tag
        tags[ref.removeprefix('refs/tags/').removesuffix('^{}')] = commit
    return tags


def number(tag):
    return tuple(int(n) for n in re.findall(r'\d+', tag))


def published_commit(source, url):
    """The commit to describe: HEAD if it is public, else the last public one before it."""
    head = git(source, 'rev-parse', 'HEAD').strip()
    if ask(source, 'branch', '-r', '--contains', head) or head in remote_tags(url).values():
        return head
    for ref in ('origin/HEAD', 'origin/main', 'origin/master'):
        base = ask(source, 'merge-base', 'HEAD', ref)
        if base:
            print(f'HEAD {head[:10]} is not published. Using {base[:10]}, the last commit that is.')
            return base
    sys.exit(f'{source}: HEAD is not published, and no published commit was found before it.')


def quote(text):
    return "'" + text.replace('\\', '\\\\').replace("'", "\\'") + "'"


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('id')
p.add_argument('name')
p.add_argument('repo')
p.add_argument('--summary', required=True)
p.add_argument('--tag')
p.add_argument('--omit', default='')
a = p.parse_args()

registry_file, front_file = ROOT / 'assets/databases.js', ROOT / 'index.html'
registry, front = registry_file.read_text(encoding='utf-8'), front_file.read_text(encoding='utf-8')
known, folder = topics(), ROOT / a.id
omit = [f for f in a.omit.split(',') if f]
if not re.fullmatch(r'[a-z][a-z0-9]*', a.id):
    sys.exit('The id must be lower-case letters and digits, for example duckdb.')
if not re.fullmatch(r'[\w.-]+/[\w.-]+', a.repo):
    sys.exit('Give the repository as owner/name on GitHub.')
if folder.exists() or f"id: '{a.id}'" in registry:
    sys.exit(f'{a.id} is already on the site.')
if set(omit) - set(known):
    sys.exit(f'Not a topic: {", ".join(sorted(set(omit) - set(known)))}')

# 1. the source
url = f'https://github.com/{a.repo}'
source = ROOT.parent / a.repo.split('/')[1]
if not source.exists():
    tags = remote_tags(url)
    if not a.tag:
        stable = sorted((t for t in tags if number(t) and not PRERELEASE.search(t)), key=number)
        print(f'{source} does not exist. Newest release tags that look stable, latest last:')
        print('  ' + ', '.join(stable[-8:]) if stable else '  none found')
        sys.exit('Check the right one on the project\'s release page, then run again with --tag <tag>.')
    if a.tag not in tags:
        sys.exit(f'{url} has no tag {a.tag}.')
    subprocess.run(['git', '-c', 'advice.detachedHead=false', 'clone', '--depth', '1', '--branch',
                    a.tag, url, str(source)], check=True)
elif a.tag:
    print(f'{source} is already there and is used as it is; --tag is ignored.')
if a.repo.lower() not in re.sub(r'\.git$', '', ask(source, 'remote', 'get-url', 'origin')).lower():
    sys.exit(f'{source} is not a clone of {a.repo}.')
commit = published_commit(source, url)
newest = sorted((t for t in remote_tags(url) if number(t) and not PRERELEASE.search(t)), key=number)
version = (ask(source, 'describe', '--tags', '--exact-match', commit)
           or ask(source, 'describe', '--tags', commit) or 'CHANGE-ME')

# 2. the registry and the front page
planned = [f for f in known if f not in omit and f != 'index.html']


def rows(files):
    lines, line = [], ''
    for f in map(quote, files):
        if len(line) + len(f) > 84:
            lines.append(line.rstrip())
            line = ''
        line += f + ', '
    return '\n        '.join(lines + [line.rstrip(', ')])


omitted = f',\n      omit: [{rows(omit)}]' if omit else ''
entry = f'''  {{
    id: {quote(a.id)},
    name: {quote(a.name)},
    repo: {quote(a.repo)}, // owner/name on GitHub
    summary: {quote(a.summary)},
    version: {quote(version.removeprefix('v'))},
    source: '{url}/tree/{commit}',
    pages: pagesFor({{
      planned: [
        {rows(planned)}
      ]{omitted}
    }})
  }}
];'''
end = registry.rindex('  }\n];')
links = list(re.finditer(r'\n( *)<li><a href="\w+/index\.html">.*?</a></li>', front))
if not links:
    sys.exit('index.html: the <noscript> list of databases was not found.')
at = links[-1]

# 3. the database's folder
licences = [n for n in git(source, 'ls-tree', '--name-only', commit).splitlines()
            if re.match(r'(licen[cs]e|copying|copyright|notice)', n, re.I)]
found = scout(source, commit)
start = '\n'.join(f'- `{f}`: ' + (', '.join(f'`{x}`' for x in found[f])
                                 or 'nothing found by name') for f in planned)
page = (ROOT / '_template/index.html').read_text(encoding='utf-8')
page = page.replace('data-db="CHANGE-ME"', f'data-db="{a.id}"').replace('CHANGE-ME', a.name)
texts = []
for n in licences:
    if ask(source, 'cat-file', '-t', f'{commit}:{n}') == 'blob':
        texts.append(f'--- {n} ---\n\n' + git(source, 'show', f'{commit}:{n}').strip())
notice = f'''CHANGE-ME: read the licence below, name it here, then delete this line.

These pages describe {a.name} ({url}). Names, short code
fragments, commands and file layouts in them come from that project's source and documentation,
which are distributed under the licence below.

''' + ('\n\n'.join(texts) or 'CHANGE-ME: no licence file at the top of the repository') + '\n'
sources = f'''# {a.name} sources

Repository: {url}, version {version.removeprefix('v')}, commit `{commit}`.

Source folder: `../{source.name}`, next to this repository.

Each section lists the files a page links to or that were read for it; it is not a complete record.
Add a file when a claim comes from it. Paths are from the top of the source repository.

## index.html

CHANGE-ME: list the files used, or write "No source file recorded."

## Not written yet: where to start

Found by name with the scout script in tools/, so check them. "Nothing found" may mean the topic does not apply.

{start}
'''

# write only now, when nothing above has failed
folder.mkdir()
for name, text in (('index.html', page), ('NOTICE.txt', notice), ('SOURCES.md', sources)):
    (folder / name).write_text(text, encoding='utf-8', newline='\n')
registry_file.write_text(registry[:end] + '  },\n' + entry + registry[end + len('  }\n];'):],
                         encoding='utf-8', newline='\n')
front_file.write_text(front[:at.end()] + f'\n{at[1]}<li><a href="{a.id}/index.html">{a.name}</a></li>'
                      + front[at.end():], encoding='utf-8', newline='\n')

print(f'''
Newest release tag that looks stable: {newest[-1] if newest else 'none'}. If the source is older or a
development version, tell the owner which version is described.

Added {a.name}, version {version}, commit {commit}.
Licence files copied to {a.id}/NOTICE.txt: {", ".join(licences) or "NONE FOUND"}
Topics with nothing found by name: {", ".join(f for f in planned if not found[f] and f != "core-ideas.html") or "none"}

Left to do by hand:
1. Read the licence, finish {a.id}/NOTICE.txt, and tell the owner if it is not a permissive one.
2. In assets/databases.js check the version, and move topics that do not apply from planned to omit.
3. Write {a.id}/index.html, then list its sources in {a.id}/SOURCES.md.
Until then python tools/check.py {a.id} reports exactly these as errors.''')
