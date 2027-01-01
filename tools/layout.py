"""Opens pages in a hidden browser and uses every control and menu link: layout, script errors, contrast.

Usage: python tools/layout.py [database id] [page.html ...]
       python tools/layout.py <other folder> <page.html> ...   for a draft that is not in the registry
       python tools/layout.py --again ...      also if these exact files passed before
       python tools/layout.py --shot <folder> [--theme <name>|all] [database id] <page.html> ...
--shot tests nothing: it saves pictures of the pages, wide and narrow side by side, to look at. They have the first
color theme if you name none. Without a database id, the page is in the main folder, such as index.html.

Uses an installed Chrome, Edge or Chromium with a temporary profile. If there is none, it prints an
address to open in any browser and waits. Exit code 1 if there are problems. Changes nothing.
It cannot judge whether a page looks good or reads well: look at new pages too.
"""
import functools
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
SECONDS = 600
result, done = [], threading.Event()


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        result.append(self.rfile.read(int(self.headers['Content-Length'])).decode())
        self.send_response(204)
        self.end_headers()
        done.set()


def git(*words):
    done = subprocess.run(['git', '-C', str(ROOT), *words], capture_output=True, text=True)
    return done.stdout.rstrip('\n') if done.returncode == 0 else None


def files_now():
    """One name for the exact content of all files. '' if some of it is not in the index, or without git."""
    state = git('status', '--porcelain')
    # the second letter is a change that is not in the index
    if state is None or any(line[1] != ' ' for line in state.splitlines()):
        return ''
    return git('write-tree') or ''


def browser():
    for name in ('google-chrome', 'chrome', 'chromium', 'chromium-browser', 'msedge', 'microsoft-edge'):
        if shutil.which(name):
            return shutil.which(name)
    places = [Path(os.environ[k]) / p for k in ('ProgramFiles', 'ProgramFiles(x86)', 'LocalAppData')
              if k in os.environ
              for p in ('Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe')]
    places += [Path(f'/Applications/{n}.app/Contents/MacOS/{n}')
               for n in ('Google Chrome', 'Microsoft Edge', 'Chromium')]
    return next((str(p) for p in places if p.exists()), None)


args = sys.argv[1:]
if args and args[0] in ('-h', '--help'):
    sys.exit(__doc__)
# the commit and the push both test every page: the second time there is nothing new to find
again = '--again' in args
args = [a for a in args if a != '--again']
passed = None
if not args and (where := git('rev-parse', '--git-path', 'layout-passed')):
    passed, now = ROOT / where, files_now()
    if now and not again and passed.exists() and passed.read_text().split('\n')[0] == now:
        sys.exit(print(passed.read_text().split('\n')[1] + ' (tested before with the same files)'))
shots = None
known = re.findall(r"(\w+): '", re.search(r'const THEMES = \{(.*?)\}', (ROOT / 'assets/theme.js').read_text(encoding='utf-8'))[1])
themes = known[:1]
named = '--theme' in args[:-1]
if named:
    i = args.index('--theme')
    themes = known if args[i + 1] == 'all' else [args[i + 1]]
    if not set(themes) <= set(known):
        sys.exit(f'No theme {args[i + 1]}. Known: {", ".join(known)}')
    del args[i:i + 2]
if args and args[0] == '--shot':
    if len(args) < 3 or not args[-1].endswith('.html'):
        sys.exit(__doc__)
    shots, args = Path(args[1]).resolve(), args[2:]
    shots.mkdir(parents=True, exist_ok=True)
query = [('report', '1')] + [('page' if a.endswith('.html') else 'db', a) for a in args]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/tools/layout.html?'
exe = browser()


def start(profile, url, *more):
    return subprocess.Popen(
        [exe, '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', *more,
         f'--user-data-dir={profile}', url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def answer(profile, url):
    """Opens the address and waits until the page has reported its result."""
    result.clear()
    done.clear()
    run = start(profile, url, '--window-size=1400,1000') if exe else None
    if not run:
        print(f'No Chrome or Edge found. Open this address in a browser:\n{url}', flush=True)
    finished = done.wait(SECONDS)
    if run:
        run.terminate()
        run.wait()
    if not finished:
        sys.exit(f'No result after {SECONDS} seconds.')
    return result[0]


with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    if shots:
        if not exe:
            sys.exit('Pictures need Chrome or Edge.')
        folder = '' if args[0].endswith('.html') else args.pop(0) + '/'
        for path in [folder + page for page in args]:
            if not (ROOT / path).exists():
                sys.exit(f'{path} does not exist.')
            height = int(answer(profile, base + urlencode({'shot': path, 'report': 1})))
            for theme in themes:
                for n, top in enumerate(range(0, height, 1500)):
                    file = shots / ('-'.join(filter(None, [path[:-5].replace('/', '-'), named and theme, str(n + 1)])) + '.png')
                    start(profile, base + urlencode({'shot': path, 'top': top, 'theme': theme}), '--window-size=1700,1500',
                          '--virtual-time-budget=4000', f'--screenshot={file}').wait(60)
                    print(file)
        sys.exit()
    text = answer(profile, base + urlencode(query))
server.shutdown()
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
print(text)
good = ', 0 problems' in text
if good and passed and now and now == files_now():
    passed.write_text(f'{now}\n{text}')
sys.exit(0 if good else 1)
