"""Runs a database's saved examples on the real database, and compares the results with the saved ones.

Usage: python tools/run.py <id> <topic> [...]       run <id>/examples/<topic>.txt and print the results
       python tools/run.py <id> <topic> --save      also store them as <topic>.out.txt, after you checked them
       python tools/run.py <id> --check             run all examples; print only results that changed
       python tools/run.py <id> - < file            run statements that are not saved

An examples file holds blocks with an empty line between them. Each block is one run of the command
line program, so an error in one does not stop the next. Lines at the start of a block:
    # text              what the block shows
    # show: <regex>     print only the parts of the output that match, one a line
    # files             also list the files in the folder after the run
setup.txt runs first, in an empty folder: it makes the test data. Each topic starts with a new copy of
that folder, and its blocks share it.

<id>/SOURCES.md says how to start the program, under "Running it", with {builds} for the folder of
builds, {sources} for the folder of source code, {examples} for <id>/examples and {file} for the file with
the statements:
    Command: `{builds}/<id>/program --file {file}`
Without {file}, the program gets the statements on standard input.
Results are cut at 40 lines a block, and times are replaced by <time>. Needs only Python.
"""
import difflib
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMP = Path(tempfile.gettempdir())
FOLDERS = {
    'builds': Path(os.environ.get('DATABASE_BUILDS') or TEMP / 'database-builds'),
    'sources': Path(os.environ.get('DATABASE_SOURCES') or TEMP / 'database-sources')}


def command(db):
    book = (ROOT / db / 'SOURCES.md').read_text(encoding='utf-8')
    m = re.search(r'^Command: `(.+)`', book, re.M)
    if not m:
        sys.exit(f'{db}/SOURCES.md has no "Command: `...`" line under "Running it". See guides/run-database.md.')
    parts = [p.format(file='{file}', examples=(ROOT / db / 'examples').as_posix(), **{k: v.as_posix() for k, v in FOLDERS.items()}) for p in shlex.split(m[1])]
    program = shutil.which(parts[0])
    if not program:
        sys.exit(f'{parts[0]} is missing: build it as described in {db}/SOURCES.md.')
    return [program, *parts[1:]]


def run(start, block, folder):
    show = re.findall(r'^# show: (.*)', block, re.M)
    text = re.sub(r'^#.*\n?', '', block, flags=re.M).strip()
    script = folder / 'statements.txt'
    script.write_text(text + '\n', encoding='utf-8', newline='\n')
    given = {'stdin': subprocess.DEVNULL} if any('{file}' in a for a in start) else {'input': (text + '\n').encode()}
    try:
        done = subprocess.run([a.replace('{file}', str(script)) for a in start], cwd=folder, timeout=300,
                              **given, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        out = done.stdout.decode('utf-8', 'replace').replace('\r', '')
    except subprocess.TimeoutExpired:
        out = 'stopped after 300 seconds'
    out = re.sub(r'\b\d+(\.\d+)?\s?(ns|µs|us|ms|s|seconds?)\b', '<time>', out)
    # no private folder names in a public file, and no table borders that change with the longest value
    for name in (folder, TEMP, Path.home()):
        for text_of_it in (str(name), name.as_posix(), str(name).replace('\\', '\\\\')):
            out = re.sub(re.escape(text_of_it), '<folder>', out, flags=re.I)
    out = re.sub(r' +(?=\|)', ' ', re.sub(r'([-=─])\1{3,}', r'\1\1\1', out))
    if show:
        out = '\n'.join(m[0].strip() for m in re.finditer(show[0], out))
    if re.search(r'^# files$', block, re.M):
        out += '\nfiles: ' + ' '.join(sorted(p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file() and p != script))
    lines = [x.rstrip()[:400] for x in out.splitlines() if x.strip()]
    if len(lines) > 40:
        lines = lines[:40] + [f'... {len(lines) - 40} more lines']
    return '\n'.join(re.findall(r'^# (?!show:|files$).*', block, re.M) + ['> ' + x for x in text.splitlines()] + lines)


def results(db, name, text, start, folder):
    blocks = [b for b in re.split(r'\n\s*\n', text.strip()) if b.strip()]
    return '\n\n'.join(run(start, b, folder) for b in blocks) + '\n'


def main(args):
    save, check = '--save' in args, '--check' in args
    db, *names = [a for a in args if not a.startswith('--')] or ['']
    if not db or not (ROOT / db / 'SOURCES.md').exists() or not (names or check):
        sys.exit(__doc__)
    start, examples = command(db), ROOT / db / 'examples'
    folder = TEMP / 'database-runs' / f'{db}-{os.getpid()}'    # other sessions can run at the same time
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    setup = examples / 'setup.txt'
    if setup.exists():
        made = results(db, 'setup', setup.read_text(encoding='utf-8'), start, folder)
        if re.search(r'\berror\b', made, re.I):
            sys.exit('setup.txt failed:\n' + made)
    ready = folder.with_name(folder.name + '-setup')
    shutil.rmtree(ready, ignore_errors=True)
    shutil.copytree(folder, ready)
    if check:
        names = sorted(p.stem for p in examples.glob('*.txt') if p.stem != 'setup' and not p.stem.endswith('.out'))
    changed = 0
    for name in names:
        file = examples / f'{name}.txt'
        if name != '-' and not file.exists():
            sys.exit(f'{db}/examples/{name}.txt does not exist')
        shutil.rmtree(folder, ignore_errors=True)
        shutil.copytree(ready, folder)
        new = results(db, name, sys.stdin.read() if name == '-' else file.read_text(encoding='utf-8'), start, folder)
        saved = examples / f'{name}.out.txt'
        if check:
            old = saved.read_text(encoding='utf-8') if saved.exists() else ''
            if old != new:
                changed += 1
                print(f'{name} changed:')
                print('\n'.join(difflib.unified_diff(old.splitlines(), new.splitlines(), 'saved', 'now', lineterm='', n=2)))
        else:
            print(new)
            if save and name != '-':
                saved.write_text(new, encoding='utf-8', newline='\n')
    if check:
        print(f'{len(names)} files of examples, {changed} changed')
    shutil.rmtree(folder, ignore_errors=True)
    shutil.rmtree(ready, ignore_errors=True)
    return 1 if changed else 0


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
