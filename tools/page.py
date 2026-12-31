"""Puts a written page in place and runs every check on it, printing only what is wrong.

Usage: python tools/page.py put <id> <page.html> <draft>    write the page from a draft, then check it
       python tools/page.py check <id> <page.html ...>      only check
       add --shot <folder>                                  also save pictures to look at

A draft is a text file outside the repository: the content of <main>, then, if the page has a script,
a line "@@script" and the script. Without that line the page keeps the script it has. The frame of the
page, data.js, the src: links, long lines and the place of the script (a file of its own above 50
lines) are done here. The page must exist: start it
with tools/new_topic.py. Exit code 1 if something is wrong. Needs Python, git and, for layout, a browser.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def wrap(html):
    """Breaks long lines at a space outside a tag; leaves <pre> alone."""
    out = []
    for part in re.split(r'(<pre.*?</pre>)', html, flags=re.S):
        if part.startswith('<pre'):
            out.append(part)
            continue
        lines = []
        for line in part.split('\n'):
            indent = re.match(' *', line)[0]
            extra = ''
            while len(line) > 110:
                cuts = [m.start() for m in re.finditer(' ', line) if len(indent) + 20 < m.start() <= 104
                        and line[:m.start()].count('<') == line[:m.start()].count('>')]
                if not cuts:
                    break
                lines.append(line[:cuts[-1]])
                extra = '  '
                line = indent + extra + line[cuts[-1] + 1:]
            lines.append(line)
        out.append('\n'.join(lines))
    return ''.join(out)


def put(db, page, draft):
    target = ROOT / db / page
    if not target.exists():
        sys.exit(f'{db}/{page} does not exist: python tools/new_topic.py {db} {page}')
    main, new_script, script = Path(draft).read_text(encoding='utf-8').partition('@@script\n')
    main = re.sub(r'^\s*<main>|</main>\s*$', '', main).strip('\n')
    html = target.read_text(encoding='utf-8')
    html = re.sub(r'<main>.*?</main>', lambda m: f'<main>\n{wrap(main)}\n</main>', html, flags=re.S)
    if new_script:
        tags, script = '', script.strip('\n')
        data, own = ROOT / db / 'data.js', target.with_suffix('.js')
        if data.exists():
            # names that data.js defines and the page's script uses
            names = re.findall(r'^(?:const|let|function)\s+(\w+)', data.read_text(encoding='utf-8'), re.M)
            if any(re.search(rf'\b{n}\b', script) for n in names):
                tags = '<script src="data.js"></script>\n'
        if script.count('\n') > 50:
            own.write_text(script + '\n', encoding='utf-8', newline='\n')
            tags += f'<script src="{own.name}"></script>\n'
        else:
            own.unlink(missing_ok=True)
            if script:
                tags += f'<script>\n{script}\n</script>\n'
        html = re.sub(r'(<script src="\.\./assets/site\.js"></script>\n).*?</body>', lambda m: m[1] + tags + '</body>', html, flags=re.S)
    target.write_text(html, encoding='utf-8', newline='\n')


def check(db, pages, shot):
    def tool(*args):
        done = subprocess.run([sys.executable, str(ROOT / 'tools' / args[0]), *args[1:]], capture_output=True, cwd=ROOT)
        return done.returncode, (done.stdout + done.stderr).decode('utf-8', 'replace').strip()
    bad = 0
    code, text = tool('links.py', db, *pages)
    if code:
        bad = 1
        print(text)
    for page in pages:
        code, text = tool('prose.py', f'{db}/{page}')
        if code:
            bad = 1
            print('\n'.join(x for x in text.splitlines() if re.search(r':\d+: (?!look)', x)))
    tool('contents.py')
    code, text = tool('check.py', db)
    if code or 'warning' in text:
        bad |= code
        print('\n'.join(x for x in text.splitlines() if re.match('error|warning', x)) or text)
    code, text = tool('layout.py', db, *pages)
    if code:
        bad = 1
        print(text)
    if shot:
        print(tool('layout.py', '--shot', shot, db, *pages)[1])
    print(f'{", ".join(pages)}: ' + ('correct the lines above' if bad else 'all checks passed'))
    return bad


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    folder = None
    if '--shot' in args:
        i = args.index('--shot')
        folder = args[i + 1]
        del args[i:i + 2]
    if len(args) == 4 and args[0] == 'put':
        put(*args[1:])
        page = ROOT / args[1] / args[2]
        html, tag = page.read_text(encoding='utf-8'), '<script src="../assets/lesson.js"></script>\n'
        if re.search('class="steps"|id="openAll"|class="check"', html) and tag not in html:  # put writes the scripts after site.js again
            site = '<script src="../assets/site.js"></script>\n'
            page.write_text(html.replace(site, site + tag), encoding='utf-8', newline='\n')
        args = ['check', *args[1:3]]
    if len(args) < 3 or args[0] != 'check':
        sys.exit(__doc__)
    sys.exit(check(args[1], args[2:], folder))
