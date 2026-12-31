"""Opens pages in a hidden browser and uses every control and menu link: layout, script errors, contrast.

Usage: python tools/layout.py [database id] [page.html ...]
       python tools/layout.py <other folder> <page.html> ...   for a draft that is not in the registry
       python tools/layout.py --shot <folder> <database id> <page.html> ...
--shot tests nothing: it saves pictures of the pages, wide and narrow side by side, to look at.

Uses an installed Chrome, Edge or Chromium with a temporary profile. If there is none, it prints an
address to open in any browser and waits. Exit code 1 if there are problems. Changes nothing.
It cannot judge whether a page looks good or reads well: look at new pages too.
"""
import functools
import os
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
shots = None
if args and args[0] == '--shot':
    if len(args) < 4:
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
        for page in args[1:]:
            path = f'{args[0]}/{page}'
            if not (ROOT / path).exists():
                sys.exit(f'{path} does not exist.')
            height = int(answer(profile, base + urlencode({'shot': path, 'report': 1})))
            for n, top in enumerate(range(0, height, 1500)):
                file = shots / f'{args[0]}-{page[:-5]}-{n + 1}.png'
                start(profile, base + urlencode({'shot': path, 'top': top}), '--window-size=1700,1500',
                      '--virtual-time-budget=4000', f'--screenshot={file}').wait(60)
                print(file)
        sys.exit()
    text = answer(profile, base + urlencode(query))
server.shutdown()
print(text)
sys.exit(0 if ', 0 problems' in text else 1)
