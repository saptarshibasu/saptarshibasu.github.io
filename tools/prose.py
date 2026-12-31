"""Finds sentences on the pages that break the rules in guides/writing.md.

Usage: python tools/prose.py [id or page.html ...]      count by page, then every finding
       python tools/prose.py --text <page.html>         the text of one page, one block a line

It reads the text of the HTML and the strings in the scripts. It finds what a script can find: long
sentences and paragraphs, contractions, semicolons, long dashes, "-ing" forms, phrasal verbs, idioms,
passive voice, and words typical of generated text. Lines marked "look" can be right: decide by the
rule. Synonyms, one meaning for each word, and three nouns together need a reader.
Exit code 1 if there are findings that are not "look". Needs only Python; changes nothing.
"""
import re
import sys
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

if {'-h', '--help'} & set(sys.argv[1:]) and __name__ == '__main__':
    sys.exit(__doc__)

ROOT = Path(__file__).resolve().parent.parent
BLOCKS = {'p', 'li', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'div', 'summary', 'caption', 'label', 'button', 'title', 'main', 'ul', 'ol', 'tr', 'table', 'span', 'small', 'header', 'body'}
# words in -ing that are nouns, technical terms or no verb forms
ING = set('''string substring during nothing something anything everything sibling king ring thing bring morning
    spring evening single partitioning encoding hashing indexing logging caching parsing planning scheduling
    binding ordering padding mapping setting buffering processing sharding clustering warning meaning pipelining
    versioning checkpointing batching sampling nesting building spelling beginning engineering licensing
    grouping pruning filtering interleaving rounding locking spilling pushing streaming packing pinning remaining
    missing existing following underlying'''.split()) - {'pushing', 'filtering', 'existing', 'following', 'remaining', 'missing', 'underlying', 'spilling', 'building', 'packing'}
PHRASAL = r'''\b(?:look(?:s|ed)? (?:up|for|into)|find(?:s)? out|found out|carr(?:y|ies|ied) (?:on|out)|go(?:es)? (?:on|over|through|back|down|away)|went (?:on|over|through|back)
    |set(?:s)? up|give(?:s)? up|gave up|given up|work(?:s|ed)? out|point(?:s|ed)? out|turn(?:s|ed)? (?:on|off|out|into)|switch(?:es|ed)? (?:on|off)|make(?:s)? up|made up|take(?:s)? (?:over|up|out|off)
    |took (?:over|up|out)|taken (?:over|up|out)|put(?:s)? (?:together|in|back|off)|fill(?:s|ed)? (?:in|up)|break(?:s)? (?:down|up)|broken (?:down|up)|end(?:s|ed)? up|run(?:s)? out|ran out|clean(?:s|ed)? up
    |add(?:s|ed)? up|cut(?:s)? (?:off|down|out)|get(?:s)? (?:back|rid)|keep(?:s)? up|leave(?:s)? out|left out|come(?:s)? (?:from|back|out)|came (?:from|back)|build(?:s)? up|built up|pick(?:s|ed)? (?:up|out)
    |throw(?:s)? away|thrown away|wait(?:s|ed)? for|hand(?:s|ed)? (?:over|out|on)|pass(?:es|ed)? on|rule(?:s|d)? out|line(?:s|d)? up|join(?:s|ed)? up|deal(?:s)? with|rely on|relies on|show(?:s)? up|start(?:s|ed)? over|step(?:s|ped)? through)\b'''
PHRASAL = re.compile(re.sub(r'\s*\n\s*', '', PHRASAL), re.I)
OK_PHRASAL = re.compile(r'(?:comes?|came) from|waits? for|waited for|turns? into', re.I)
IDIOM = re.compile(r'\b(?:in turn|at once|on the fly|under the hood|out of the box|at a glance|in place|at hand|by hand|from scratch|on top of|at all|for good|the price|pays? off|in a nutshell|rule of thumb|side by side|back and forth|so to speak|to the point|as it were|step by step|free of charge|ahead of time|all the way)\b', re.I)
GENERATED = re.compile(r'\b(?:delve|seamless\w*|robust\w*|leverag\w*|crucial\w*|pivotal|vibrant|comprehensive\w*|landscape|tapestry|testament|underscore[sd]?|showcas\w*|foster\w*|intricate\w*|nuance\w*|holistic\w*|elegant\w*|powerful\w*|blazing\w*|cutting-edge|game-chang\w*|moreover|furthermore|additionally|importantly|notably|in essence|essentially|simply|just|really|truly|actually|very|quite|clever\w*|neat\w*|worth (?:knowing|noting)|it is important|keep in mind|note that|not only|think of|imagine|let us|here is where|secret|magic\w*|beauty)\b', re.I)
# technical terms, and names of files and crates, that a rule would refuse
TERMS = re.compile(r'bit-packing|dynamic programming|operating system|information passing|data skipping|magic (?:bytes|number)|work stealing|missing column|catalog-listing/|catalog-listing|testing\.md|testing guide|working with extensions', re.I)
CONTRACTION = re.compile(r"\b\w+(?:n't|'re|'ll|'ve|'d|'m)\b|\b(?:it|that|there|here|what|who|he|she|let)'s\b", re.I)
IRREGULAR = 'built kept read written made done found held put sent given taken known shown cut set lost left seen stored split hidden chosen thrown brought bought taught caught drawn grown run'
PASSIVE = re.compile(rf"\b(?:is|are|was|were|be|been|being)\s+(?:(?:not|never|always|only|also|then|first|still|usually|often|already|later)\s+)*(\w+ed|{'|'.join(IRREGULAR.split())})\b", re.I)


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.out, self.now, self.skip, self.start = [], [], 0, 1

    def flush(self):
        text = re.sub(r'\s+', ' ', ''.join(self.now)).strip()
        if text:
            self.out.append((self.start, text))
        self.now = []

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'pre', 'style'):
            self.flush()
            self.skip += 1
        elif tag in BLOCKS:
            self.flush()
        elif tag == 'code':
            self.now.append('\x01')
        elif tag == 'br':
            self.flush()

    def handle_endtag(self, tag):
        if tag in ('script', 'pre', 'style'):
            self.skip -= 1
        elif tag in BLOCKS:
            self.flush()
        elif tag == 'code':
            self.now.append('\x02')

    def handle_data(self, data):
        if not self.skip:
            if not ''.join(self.now).strip():
                self.start = self.getpos()[0] + (len(data) - len(data.lstrip('\n')))
            self.now.append(data)


def script_strings(code, line):
    """(line, text) of the strings in a script that hold words; ${...} becomes a placeholder"""
    for m in re.finditer(r"//[^\n]*|/\*.*?\*/|'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", code, re.S):
        text = m[1] or m[2] or m[3]
        if not text or '\\n' in text or re.search(r'^(git |cmake |\.\.?/|https?:|[#.\w-]+\.(html|js|rs|cpp|h))', text):
            continue
        if m[3]:
            text = re.sub(r'\$\{(?:[^{}]|\{[^{}]*\})*\}', '\x01X\x02', text)
        text = unescape(re.sub(r'<code>(.*?)</code>', '\x01\\1\x02', text))
        text = re.sub(r'<[^>]+>', ' ', text).replace("\\'", "'").replace('\\"', '"')
        if len(re.findall(r"[A-Za-z]{2,}", text)) >= 3 and not re.search(r'\b(SELECT|MATCH|CREATE|COPY|INSERT|RETURN)\b.*[()*]', text):
            yield line + code[:m.start()].count('\n'), re.sub(r'\s+', ' ', text).strip()


def blocks(path):
    code = path.read_text(encoding='utf-8')
    if path.suffix == '.js':
        return list(script_strings(code, 1))
    parser = Text()
    parser.feed(code)
    parser.flush()
    found = parser.out
    for m in re.finditer(r'<script>(.*?)</script>', code, re.S):
        found += script_strings(m[1], 1 + code[:m.start(1)].count('\n'))
    return found


def sentences(text):
    return [s for s in re.split(r'(?<=[.!?:])\s+(?=[\x01"“(]?[A-Z0-9\x01])', text) if s.strip()]


def findings(text):
    plain = re.sub(r'\x01[^\x02]*\x02', ' CODE ', text)
    plain = TERMS.sub('TERM', plain)
    plain = re.sub(r'"[^"]*"|“[^”]*”', ' QUOTE ', plain)
    parts = sentences(plain)
    ended = [s for s in parts if re.search(r'[.!?:]$', s)]
    if len(ended) > 6:
        yield f'{len(ended)} sentences in a paragraph'
    for s in parts:
        n = len(re.findall(r"[\w'’-]*\w", s))
        if n > 25:
            yield f'{n} words: {s.strip()[:60]}...'
    if ';' in plain:
        yield 'semicolon'
    if '—' in plain or ' – ' in plain:
        yield 'long dash'
    for name, rule in (('contraction', CONTRACTION), ('idiom', IDIOM), ('filler', GENERATED)):
        for m in rule.finditer(plain.replace('’', "'")):
            yield f'{name}: {m[0]}'
    for m in PHRASAL.finditer(plain):
        yield ('look, ' if OK_PHRASAL.match(m[0]) else '') + f'phrasal verb: {m[0]}'
    for w in re.findall(r'\b[A-Za-z]+ing\b', plain):
        if w.lower() not in ING and w != w.upper():
            yield f'-ing: {w}'
    for m in PASSIVE.finditer(plain):
        yield f'look, passive: {m[0]}'


def main(args):
    show = args[:1] == ['--text']
    args = args[1:] if show else args
    paths = []
    for a in args or sorted(p.parent.name for p in ROOT.glob('*/SOURCES.md')) + ['index.html', 'assets/databases.js']:
        p = ROOT / a
        paths += sorted([*p.glob('*.html'), *p.glob('*.js')]) if p.is_dir() else [p] + [
            q for q in [p.with_suffix('.js')] if q.exists() and p.suffix == '.html']
    if show:
        for p in paths:
            for line, text in blocks(p):
                print(f'{p.name}:{line}: ' + re.sub('[\x01\x02]', '`', text))
        return 0
    bad, lines, total = 0, [], {}
    for p in paths:
        for line, text in blocks(p):
            for f in findings(text):
                name = p.relative_to(ROOT).as_posix()
                look = f.startswith('look')
                bad += not look
                total.setdefault(name, [0, 0])[look] += 1
                lines.append(f'{name}:{line}: {f}')
    for name, (a, b) in total.items():
        print(f'{name}: {a} findings, {b} to look at')
    if len(args) == 1 or bad < 60:
        print('\n'.join(x for x in lines if ': look' not in x or len(args) == 1))
    print(f'{bad} findings, {len(lines) - bad} to look at')
    return 1 if bad else 0


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
