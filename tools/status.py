"""Says what is unfinished and what to do next. Usage: python tools/status.py

Run it at the start of a session and after a long conversation was shortened.
Prints nothing when everything is written and valid. Needs only Python and git; changes nothing.
"""
import re
import subprocess
import sys

if {'-h', '--help'} & set(sys.argv[1:]) and __name__ == '__main__':
    sys.exit(__doc__)

sys.dont_write_bytecode = True
from source import ROOT, entries  # noqa: E402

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
        print('  Go on with step 5 of guides/update-version.md. Do not push before this list is empty.')
changed = subprocess.run(['git', '-C', str(ROOT), 'status', '--short'], capture_output=True).stdout.decode()
if changed.strip():
    print(f'Not committed: {len(changed.splitlines())} files.')
