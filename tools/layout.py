"""Opens pages in a hidden browser and uses every control: layout, script errors, contrast.

Usage: python tools/layout.py [database id] [page.html ...]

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
query = [('report', '1')] + [('page' if a.endswith('.html') else 'db', a) for a in args]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/tools/layout.html?{urlencode(query)}'
exe = browser()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    run = subprocess.Popen(
        [exe, '--headless=new', '--disable-gpu', '--no-first-run', '--window-size=1400,1000',
         f'--user-data-dir={profile}', url],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) if exe else None
    if not run:
        print(f'No Chrome or Edge found. Open this address in a browser:\n{url}', flush=True)
    finished = done.wait(SECONDS)
    if run:
        run.terminate()
        run.wait()
server.shutdown()
if not finished:
    sys.exit(f'No result after {SECONDS} seconds.')
print(result[0])
sys.exit(0 if ', 0 problems' in result[0] else 1)
