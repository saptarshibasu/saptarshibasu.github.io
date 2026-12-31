"""Says what is unfinished and what to do next. Usage: python tools/status.py

Run it at the start of a session and after a long conversation was shortened.
It also names the branch, and the work of other sessions. If the main folder has no work in progress, it brings
it to the newest main branch. Needs only Python and git.
"""
import re
import sys

if {'-h', '--help'} & set(sys.argv[1:]) and __name__ == '__main__':
    sys.exit(__doc__)

sys.dont_write_bytecode = True
from branch import fetch, git, main_folder, main_name, merged, shown, update, work  # noqa: E402
from source import ROOT, entries  # noqa: E402

fetch()
update(quiet=True)
registry = (ROOT / 'assets/databases.js').read_text(encoding='utf-8')
order = re.findall(r"^  \['([\w-]+\.html)'", registry.partition('const REQUEST_PATH')[0], re.M)
first = ['index.html', 'source-map.html', 'query-journey.html']
order = first + [f for f in order if f not in first + ['core-ideas.html']] + ['core-ideas.html']
for db, entry in entries().items():
    started = [p.name for p in sorted((ROOT / db).glob('*.html'))
               if re.search(r'CHANGE-ME|class="todo"', p.read_text(encoding='utf-8'))]
    left = [f for f in order if f in entry['planned']]
    if started or left:
        print(f'{entry["name"]} ({db}) is not finished.')
        if started:
            print(f'  Started, still template text: {", ".join(started)}')
        if left:
            print(f'  Not started, in this order: {", ".join(left)}')
        print(f'  Next: ' + (f'finish {db}/{started[0]}' if started else
                             f'python tools/new_topic.py {db} {left[0]}')
              + ', following guides/write-topic.md. Commit after each topic.')
    sources = ROOT / db / 'SOURCES.md'
    moved = re.search(r'^## Still to check after the move from.*?(?=^## |\Z)',
                      sources.read_text(encoding='utf-8') if sources.exists() else '', re.M | re.S)
    if moved:
        todo = re.findall(r'^- (.*)', moved[0], re.M)
        print(f'{entry["name"]} ({db}) is being updated. Left in {db}/SOURCES.md: {", ".join(todo) or "delete the section"}')
        print('  Go on with step 5 of guides/update-version.md. Do not open the pull request before this list is empty.')
changed = git('status', '--short', need=False)
if changed:
    print(f'Not committed: {len(changed.splitlines())} files.')
here = git('branch', '--show-current', need=False)
others = [w for w in work() if w[0] != here and not merged(w[0], f'origin/{main_name()}')]
if others:
    print('Other sessions or open branches: ' + ', '.join(w[0] for w in others) + '. See python tools/branch.py list')
# the owner looks at the main folder
there = shown() or git('branch', '--show-current', cwd=main_folder())
hidden = here and here != main_name() and there != here
if there not in ('', main_name(), here):
    print(f'The main folder shows {there}.')
if hidden:
    print('The owner does not see this branch in the main folder. If it has commits: python tools/branch.py show')
if here == main_name():
    print(f'You are on {here}. Before you change a file: python tools/branch.py start <name>, see guides/branches.md')
elif here:
    print(f'You are on the branch {here}. If this conversation made it, go on here: no new branch, and no pull request before the owner asks.')
else:
    print('This folder has no branch. Before you change a file: python tools/branch.py start <name>, see guides/branches.md')
