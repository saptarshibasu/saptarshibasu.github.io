"""Checks the site. Usage: python tools/check.py [database id]

Source paths are checked in the copy that tools/source.py keeps, which is fetched when missing.
Exit code 1 if there are errors. Needs only Python and git; changes nothing.
"""
import html.parser
import re
import subprocess
import sys

if {'-h', '--help'} & set(sys.argv[1:]) and __name__ == '__main__':
    sys.exit(__doc__)

sys.dont_write_bytecode = True
import contents  # noqa: E402
from public import problems  # noqa: E402
from source import ROOT, fetch  # noqa: E402

errors, warnings = [], []


def read(path):
    return path.read_text(encoding='utf-8')


def files_in(entry, key):
    m = re.search(rf'\b{key}: \[(.*?)\]', entry, re.S)
    return re.findall(r"'([\w-]+\.html)'", m[1]) if m else []


class Tags(html.parser.HTMLParser):
    """Finds the first end tag that does not fit. These tags need one."""
    pairs = set('div details summary section table ul ol pre main header nav h1 h2 h3 a b button span code'.split())

    def __init__(self, text):
        super().__init__()
        self.stack, self.bad = [], ''
        self.feed(text)
        if self.stack and not self.bad:
            self.bad = f'<{self.stack[-1][0]}> of line {self.stack[-1][1]} is not closed'

    def handle_starttag(self, tag, attrs):
        if tag in self.pairs:
            self.stack.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag not in self.pairs or self.bad:
            return
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            self.bad = f'</{tag}> in line {self.getpos()[0]} does not fit'


def check_page(page):
    text, name = read(page), page.relative_to(ROOT).as_posix()
    ids = re.findall(r'\sid="([^"$]+)"', text)
    if re.search(r'["\'`]src:', re.sub(r'<pre.*?</pre>', '', text, flags=re.S)):
        errors.append(f'{name}: short source links left; run python tools/links.py')
    if re.search(r'<\w[^>$]*\sid=[^"\'\s]', text):
        errors.append(f'{name}: put quotes around ids')
    for dup in {i for i in ids if ids.count(i) > 1}:
        errors.append(f'{name}: id "{dup}" is used twice')
    for _, link in re.findall(r'''(?:href|src)=(["'])(.*?)\1''', text):
        if '$' in link or re.match(r'[a-z]+:', link):
            continue
        path, _, anchor = link.partition('#')
        target = (page.parent / path) if path else page
        if not target.exists():
            errors.append(f'{name}: broken link {link}')
        elif anchor and f'id="{anchor}"' not in read(target):
            errors.append(f'{name}: no such anchor {link}')

    # a figure explains: it does not ask the reader
    for step in re.findall(r'<li>((?:(?!</li>).)*\?)\s*</li>', ''.join(re.findall(r'<ol class="steps">.*?</ol>', text, re.S)), re.S):
        errors.append(f'{name}: a step ends with a question: "{" ".join(step.split())[-50:]}"')
    if page.parent != ROOT / 'tools':
        check_colors(page, text)


COLOR = 'white|black|blue|navy|cyan|amber|yellow|gold|green|lime|olive|purple|violet|magenta|orange|teal|gr[ae]y|silver|pink|brown|red'


def check_colors(page, text):
    """The color theme changes from visit to visit, so a page has no colors of its own."""
    name, code = page.relative_to(ROOT).as_posix(), page.with_suffix('.js')
    for name, whole in [(name, text)] + ([(name[:-5] + '.js', read(code))] if page.suffix == '.html' and code.exists() else []):
        whole = re.sub(r'href=(["\']).*?\1', '', whole)
        fixed = re.findall(r'''(?<=[:"'\s(])(?:#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl)a?\([^)]*\))''', whole)
        fixed += re.findall(rf'''(?:color|background|border[\w-]*|fill|stroke)["']?\s*[:=]\s*["']?[^;"'<>]*?\b(?:{COLOR})\b''', whole, re.I)
        for found in fixed:
            errors.append(f'{name}: the color {found} is fixed. Use a variable of assets/style.css')
        for found in re.findall(r'\b(?:blue|amber|yellow|green|purple|violet|orange|teal|gr[ae]y|pink|red(?!-black))\b.{0,30}', whole, re.I):
            warnings.append(f'{name}: names a color, but each theme has others: "{found}"')


def check_database(entry, topics):
    def field(key):
        m = re.search(rf"^\s*{key}: '([^']*)'", entry, re.M)
        return m[1] if m else ''
    db, repo = field('id'), field('repo')
    folder = ROOT / db
    source = re.search(r'/tree/([0-9a-f]{40})$', field('source'))
    if not folder.is_dir():
        return errors.append(f'{db}: no folder')
    if not source:
        errors.append(f'{db}: source must end in /tree/ and a full commit')
    commit = source[1] if source else ''
    if not field('version') or not re.fullmatch(r'\d{4}-\d\d-\d\d', field('date')):
        errors.append(f'{db}: needs version and date (of the commit, as 2001-12-31): the Overview shows them')

    # pages against the registry
    planned, omit = files_in(entry, 'planned'), files_in(entry, 'omit')
    for f in planned + omit:
        if f not in topics:
            errors.append(f'{db}: unknown topic {f}')
        if (folder / f).exists():
            errors.append(f'{db}/{f}: exists, but is listed as planned or omitted')
    listed = {f for f in re.findall(r"\['([\w-]+\.html)'", entry)}
    expected = {f for f in topics if f not in planned + omit} | (listed - set(planned + omit))
    pages = {p.name for p in folder.glob('*.html')}
    errors.extend(f'{db}/{f}: missing' for f in sorted(expected - pages))
    errors.extend(f'{db}/{f}: not in assets/databases.js' for f in sorted(pages - expected))
    for f in ('NOTICE.txt', 'SOURCES.md'):
        if not (folder / f).exists():
            errors.append(f'{db}/{f}: missing')

    if 'CHANGE-ME' in entry:
        errors.append(f'{db}: CHANGE-ME is left in assets/databases.js')
    notice = read(folder / 'NOTICE.txt') if (folder / 'NOTICE.txt').exists() else ''
    if notice and ('CHANGE-ME' in notice or field('name') not in notice
                   or f'github.com/{repo}' not in notice):
        errors.append(f'{db}/NOTICE.txt: must name {field("name")} and github.com/{repo}, '
                      'with no CHANGE-ME left')

    # the links for readers with experience
    deep = re.search(r'\n    deep: \[(.*?)\n    \]', entry, re.S)
    for f, _, anchor in (link.partition('#') for link in re.findall(r"\['([^']+)'", deep[1] if deep else '')):
        if not (folder / f).exists() or anchor and f'id="{anchor}"' not in read(folder / f):
            errors.append(f'{db}: "deep" in assets/databases.js links to {f}#{anchor}, which does not exist')

    # the main repository, then any others the entry lists under "also"
    repos = [(repo, commit)] if repo else []
    also = re.search(r'\balso: \[(.*?\])\s*\]', entry, re.S)
    repos += re.findall(r"\['([^']+)', '([0-9a-f]{40})'\]", also[1]) if also else []

    # contents and source links. wanted: for each repository, path -> where it is mentioned
    wanted, linked = [{} for _ in repos], {}
    for p in sorted([*folder.glob('*.html'), *folder.glob('*.js')]):
        text, name = read(p), f'{db}/{p.name}'
        if len(text) > 12000:
            warnings.append(f'{name}: {len(text)} characters, consider splitting')
        if p.suffix == '.html':
            for script in ('../assets/databases.js', '../assets/site.js', p.stem + '.js'):
                needed = script.startswith('../') or (folder / script).exists()
                if needed and f'src="{script}"' not in text:
                    errors.append(f'{name}: does not load {script}')
            if re.findall(r'<link rel="stylesheet" href="(.*?)"', text) != ['../assets/style.css'] or '<style' in text:
                errors.append(f'{name}: every page has the same design: load assets/style.css and no other style')
            if re.search('class="steps"', text) and 'src="../assets/lesson.js"' not in text:
                errors.append(f'{name}: a figure in steps needs assets/lesson.js')
            if re.search(r'^  <details', text, re.M):
                errors.append(f'{name}: a closed box hides facts: make it a section with <h2>, see guides/lessons.md')
            if 'src="../assets/theme.js"' not in text:
                errors.append(f'{name}: no assets/theme.js in <head>, for the color theme')
            if 'id="tabs"' not in text:
                errors.append(f'{name}: no place for the menus, <div id="tabs">')
            if '<meta name="description"' not in text:
                errors.append(f'{name}: no description')
            if f'data-db="{db}"' not in text:
                errors.append(f'{name}: data-db is not "{db}"')
            title = re.search(r'<title>(.*?) - ', text)
            if not title or f'<h1>{title[1]}</h1>' not in text:
                errors.append(f'{name}: <h1> does not match <title>')
            if 'CHANGE-ME' in text or 'class="todo"' in text:
                errors.append(f'{name}: template text is left')
            facts = re.search(r'<table class="facts">.*?</table>', text, re.S)
            if facts and re.search(r'<td>\s*</td>', facts[0]):
                errors.append(f'{name}: a fact in "Key facts" is empty')
        for n, (r, c) in enumerate(repos):
            pattern = rf'github\.com/{re.escape(r)}/(?:blob|tree)/([^/"\s]+)/([^"#\'`\s]*)'
            for ref, path in re.findall(pattern, text):
                if ref != c:
                    errors.append(f'{name}: link to {ref}, not the recorded commit')
                elif path and '$' not in path:
                    path = path.rstrip('/')
                    wanted[n].setdefault(path, name)
                    linked.setdefault(p.stem + '.html', set()).add(
                        path if n == 0 else f'{r.split("/")[-1]}:{path}')
    if f'href="{db}/index.html"' not in read(ROOT / 'index.html'):
        errors.append(f'index.html: no <noscript> link to {db}')
    sources = folder / 'SOURCES.md'
    if sources.exists():
        text = read(sources)
        if commit and commit not in text:
            errors.append(f'{db}/SOURCES.md: does not name the recorded commit')
        for f in sorted(pages):
            if f'## {f}' not in text:
                errors.append(f'{db}/SOURCES.md: no section for {f}')
        for f in planned:
            if f'`{f}`' not in text:
                errors.append(f'{db}/SOURCES.md: no starting point for planned {f}')
        if 'CHANGE-ME' in text:
            errors.append(f'{db}/SOURCES.md: CHANGE-ME is left')
        # every file a page links to is recorded in its section, itself or by its folder
        sections = dict(re.findall(r'^## (\S+\.html)\n(.*?)(?=^## |\Z)', text, re.M | re.S))
        for f, paths in linked.items():
            known = [k.rstrip('/') for k in re.findall(r'`([^`]+)`', sections.get(f, ''))]
            for path in sorted(paths):
                if f in sections and not any(path == k or path.startswith(k + '/') for k in known):
                    errors.append(f'{db}/SOURCES.md: {f} links to {path}, not listed there')
        names = {r.split('/')[-1]: n for n, (r, _) in enumerate(repos)}
        for prefix, path in re.findall(
                r'`(?:([\w.-]+):)?([\w.@+-]+(?:/[\w.@+-]+)+/?|[\w-]+\.md)`', text):
            if repos:
                if prefix and prefix not in names:
                    errors.append(f'{db}/SOURCES.md: no repository named {prefix}')
                else:
                    wanted[names.get(prefix, 0)].setdefault(path.rstrip('/'), f'{db}/SOURCES.md')

    for example in (folder / 'examples').glob('*.txt'):
        if example.stem != 'setup' and not example.stem.endswith('.out') and not example.with_suffix('.out.txt').exists():
            errors.append(f'{db}/examples/{example.name}: no saved result, see tools/run.py')

    # does each path exist at the recorded commit?
    missing, plain_paths, checked = [], {}, 0
    for n, (r, c) in enumerate(repos):
        try:
            git = ['git', '-C', str(fetch(r, c))]
        except subprocess.CalledProcessError:
            return warnings.append(f'{db}: source paths not checked, cannot fetch {r} {c[:10]}')
        # paths written as text, on pages and in scripts, under a folder the source really has
        top = subprocess.run([*git, 'ls-tree', '-d', '--name-only', c],
                             capture_output=True).stdout.decode().split()
        plain = rf'(?<![\w./$}}-])((?:{"|".join(map(re.escape, top))})/[\w./+-]*[\w+])(?![\w*$]|\.\w|<(?!/))'
        for p in sorted([*folder.glob('*.html'), *folder.glob('*.js')]) if top else []:
            for path in re.findall(plain, read(p)):
                plain_paths.setdefault(path, f'{db}/{p.name}')

        def absent(paths, c=c, git=git):
            query = ''.join(f'{c}:{path}\n' for path in paths)
            out = subprocess.run([*git, 'cat-file', '--batch-check'], input=query.encode(),
                                 capture_output=True).stdout.decode().splitlines()
            if len(out) != len(paths):  # git stopped early: do not pass silently
                errors.append(f'{db}: git answered for {len(out)} of {len(paths)} source paths')
            return {path for path, line in zip(paths, out) if line.endswith('missing')}
        for path in absent(list(wanted[n])):
            errors.append(f'{wanted[n][path]}: {path} is not in {r} at the recorded commit')
        checked += len(wanted[n])
        missing.append(absent)
    # a path written as text names no repository, so it may be in any of them
    left = [path for path in plain_paths if not any(path in w for w in wanted)]
    checked += len(left)
    for absent in missing:
        left = [path for path in left if path in absent(left)] if left else []
    for path in left:
        errors.append(f'{plain_paths[path]}: {path} is not in the source at the recorded commit')
    print(f'{db}: {len(pages)} pages, {checked} source paths checked')


registry = read(ROOT / 'assets/databases.js')
head, _, body = registry.partition('const DATABASES')
topic_list = head[head.index('const TOPICS'):head.index('const REQUEST_PATH')]
topics = re.findall(r"^  \['([\w-]+\.html)'", topic_list, re.M)
entries = {re.search(r"id: '([^']+)'", e)[1]: e for e in re.split(r'\n  \{\n', body)[1:]}
only = sys.argv[1] if len(sys.argv) > 1 else None
if only and only not in entries:
    sys.exit(f'{only} is not in assets/databases.js. Known: {", ".join(entries)}')
for db, entry in entries.items():
    if only in (None, db):
        check_database(entry, topics)
if (ROOT / 'AGENTS.md').stat().st_size > 20000:
    errors.append('AGENTS.md: over 20,000 bytes, and some assistants ignore the rest. Move a part to a guide')
# every color theme sets the same names, and the reader can choose each of them
themes = {name: set(re.findall(r'--(\w+):#', colors)) for name, colors in
          re.findall(r'\[data-theme=(\w+)\]\{([^}]*--bg:[^}]*)\}', read(ROOT / 'assets/style.css'))}
names = re.findall(r"(\w+): '", re.search(r'const THEMES = \{(.*?)\}', read(ROOT / 'assets/theme.js'))[1])
if list(themes) != names:
    errors.append(f'assets/theme.js lists the themes {names}, but assets/style.css has {list(themes)}')
for name in themes:
    if odd := set.union(*themes.values()) - themes[name]:
        errors.append(f'assets/style.css: the theme {name} does not set {", ".join("--" + x for x in sorted(odd))}')
# each assistant looks for skills in its own folder: guides/assistants.md
skills = [{p.relative_to(ROOT / d).as_posix(): read(p) for p in (ROOT / d).rglob('*') if p.is_file()}
          for d in ('.claude/skills', '.agents/skills')]
for f in sorted({*skills[0], *skills[1]}):
    if skills[0].get(f) != skills[1].get(f):
        errors.append(f'{f}: not the same in .claude/skills and .agents/skills')
guide = read(ROOT / 'guides/topics.md')
for f in topics:
    if not (ROOT / '_template' / f).exists():
        errors.append(f'_template/{f}: missing')
    if f'## {f}:' not in guide:
        errors.append(f'guides/topics.md: no section for {f}')
for page in sorted(p for p in ROOT.glob('**/*.html') if '.claude' not in p.relative_to(ROOT).parts):
    if not only or page.parent.name in (only, ROOT.name, '_template'):
        check_page(page)
for script in ROOT.glob('*/data*.js'):
    if (script.parent / 'index.html').exists() and script.parent.name != 'assets':
        check_colors(script, read(script))
errors += problems()
if contents.old():
    errors.append(f'assets: {", ".join(contents.old())} out of date: run python tools/contents.py')
for w in warnings:
    print('warning:', w)
for e in errors:
    print('error:', e)
print(f'{len(errors)} errors, {len(warnings)} warnings')
sys.exit(1 if errors else 0)
