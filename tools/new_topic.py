"""Starts one topic: creates its page, updates the registry and SOURCES.md, and prints what to read.

Usage: python tools/new_topic.py <database id> <topic.html>

Do this just before writing the topic: until it is written, the checker reports it as unfinished.
Needs only Python.
"""
import re
import sys

sys.dont_write_bytecode = True
from scout import ROOT, topics  # noqa: E402
from source import entries  # noqa: E402

if len(sys.argv) != 3:
    sys.exit(__doc__)
db, topic = sys.argv[1:]
registry_file, folder = ROOT / 'assets/databases.js', ROOT / db
registry = registry_file.read_text(encoding='utf-8')
m = re.search(rf"\n  \{{\n    id: '{re.escape(db)}',.*?\n  \}}", registry, re.S)
if not m:
    sys.exit(f'{db} is not in assets/databases.js. Add it with tools/new_db.py.')
entry, page = m[0], folder / topic
if topic not in topics():
    sys.exit(f'{topic} is not a standard topic. Known: {", ".join(topics())}')
if page.exists():
    sys.exit(f'{db}/{topic} exists already: edit it.')
planned = re.search(r'\n?\s*planned: \[(.*?)\],?', entry, re.S)
if not planned or f"'{topic}'" not in planned[1]:
    sys.exit(f'{topic} is not planned for {db}. Is it under omit?')
name = re.search(r"\n    name: '((?:[^'\\]|\\.)*)'", entry)[1].replace("\\'", "'")

# take it off the planned list; drop the list when it is empty
rest = re.sub(rf"'{re.escape(topic)}',? ?", '', planned[1])
rest = re.sub(r'\n\s*(?=\n)', '', re.sub(r'[ \t]+(?=\n)', '', rest))
rest = re.sub(r',(\s*)$', r'\1', rest)
new = planned[0].replace(planned[1], rest) if "'" in rest else ''
new_entry = entry.replace(planned[0], new)

text = (ROOT / '_template' / topic).read_text(encoding='utf-8')
text = text.replace('data-db="CHANGE-ME"', f'data-db="{db}"').replace('CHANGE-ME', name)

sources_file = folder / 'SOURCES.md'
sources = sources_file.read_text(encoding='utf-8')
line = re.search(rf'^- `{re.escape(topic)}`: (.*)\n', sources, re.M)
start = line[1] if line else 'no starting point recorded'
if line:
    sources = sources.replace(line[0], '')
todo = f'CHANGE-ME: list the files used, one per line. Suggested start: {start}'
if topic == 'core-ideas.html':
    todo = 'A summary: see the pages it links to.'
section = f'## {topic}\n\n{todo}\n\n'
at = sources.find('## Not written yet')
if at < 0:
    sources = sources.rstrip() + '\n\n' + section.rstrip() + '\n'
else:
    tail = sources[at:] if re.search(r'^- `', sources[at:], re.M) else ''
    sources = (sources[:at] + section + tail).rstrip() + '\n'

page.write_text(text, encoding='utf-8', newline='\n')
registry_file.write_text(registry.replace(entry, new_entry), encoding='utf-8', newline='\n')
sources_file.write_text(sources, encoding='utf-8', newline='\n')

title, answer, _ = topics()[topic]
finished = [d for d, e in entries().items() if d != db and (ROOT / d / topic).exists()
            and topic not in e['planned']]
print(f'Created {db}/{topic}: {title}\n\nWhat it must answer:\n{answer}\n\nStart in the source at: {start}')
if finished:
    print(f'\nExample of depth and form: {finished[0]}/{topic}')
