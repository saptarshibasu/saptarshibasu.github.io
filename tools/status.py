"""Says what is unfinished and what to do next. Usage: python tools/status.py

Run it at the start of a session and after a long conversation was shortened.
Prints nothing when everything is written and valid. Needs only Python and git; changes nothing.
"""
import re
import subprocess
import sys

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
changed = subprocess.run(['git', '-C', str(ROOT), 'status', '--short'], capture_output=True).stdout.decode()
if changed.strip():
    print(f'Not committed: {len(changed.splitlines())} files.')
