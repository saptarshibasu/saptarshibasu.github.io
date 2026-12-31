"""Lists the source files most likely to answer each topic, so nobody has to explore for them.

Usage: python tools/scout.py <repository folder> [topic.html ...]
The folder is what python tools/source.py <id> prints.

It scores file and folder names, and file sizes, against the "Look for" words in guides/topics.md,
at the current commit (or --commit <hash>). It reads names, not code: treat the result as a place to start.
Needs only Python and git; changes nothing.
"""
import re
import subprocess
import sys
from collections import Counter, defaultdict
from math import log
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CODE = set('c cc cpp cxx h hh hpp hxx rs go java kt scala py zig swift cs erl ex g4 y yy l'.split())
SKIP = re.compile(r'(^|/)(dev|xtask|gen|benches|[\w-]+[-_]examples|[\w-]*sqllogictest|third_party|third-party|3rdparty|vendor|vendored|external|extern|deps|'
                  r'node_modules|tests?|testing|testdata|unittests?|benchmarks?|examples?|tools?|'
                  r'scripts|docs?|contrib|build|generated|bindings?|bin|tpch|tpcds|dsdgen|dbgen)(/|$)|_test\.|_tests\.|(^|/)(tests?|mocks?|testing|test_util\w*)\.|Test\.', re.I)


def git(folder, *args):
    out = subprocess.run(['git', '-C', str(folder), *args], capture_output=True)
    if out.returncode:
        sys.exit(f'git {args[0]} failed in {folder}: {out.stderr.decode().strip()}')
    return out.stdout.decode('utf-8', 'replace')


def words(name):
    """'BufferManager.cpp' -> {'buffer', 'manager'}, with plain plurals cut."""
    name = re.sub(r'([a-z0-9])([A-Z])|([A-Z])([A-Z][a-z])', r'\1\3 \2\4', name)
    return {w[:-1] if len(w) > 4 and w.endswith('s') and not w.endswith('ss') else w
            for w in re.split(r'[^a-z0-9]+', name.lower()) if w}


def topics():
    """file name -> (title, what to answer, the words to look for)"""
    text = (ROOT / 'guides/topics.md').read_text(encoding='utf-8')
    found = {}
    for file, title, body in re.findall(r'^## (\S+\.html): (.*?)\n(.*?)(?=^## |\Z)', text, re.M | re.S):
        look = re.search(r'^Look for: (.*?)\.?$', body, re.M)
        found[file] = title, body.strip(), look[1].split(', ') if look else []
    return found


def scout(folder, commit='HEAD', limit=8):
    """topic file name -> up to `limit` paths, best first"""
    size = {}
    for line in git(folder, 'ls-tree', '-r', '-l', commit).splitlines():
        info, name = line.split('\t', 1)
        size[name] = int(info.split()[3]) if info.split()[3].isdigit() else 0  # '-': submodule
    names = list(size)
    top = [n for n in names if '/' not in n]
    code = [n for n in names if n.rsplit('.', 1)[-1] in CODE and not SKIP.search(n)]
    stems = defaultdict(set)     # file without extension -> its words; headers join their source
    first, bytes_of = {}, Counter()

    def header(n):
        return n.rsplit('.', 1)[-1] in ('h', 'hh', 'hpp', 'hxx')

    def base(n):
        name = n.rsplit('/', 1)[-1].rsplit('.', 1)[0]
        if name in ('mod', 'lib', 'index', '__init__') and '/' in n:  # named after its folder
            name = next((d for d in reversed(n.split('/')[:-1]) if d not in ('src', 'lib')), name)
        return name
    bodies = defaultdict(list)   # headers join the source file of the same name
    for n in code:
        if not header(n):
            bodies[base(n)].append(n)
    for n in code:
        same = bodies[base(n)] if header(n) else []
        # several of that name: the one whose folder has the same name too
        near = [b for b in same if b.split('/')[-2:-1] == n.split('/')[-2:-1]] or same
        stem = (near[0] if near else n).rsplit('.', 1)[0]
        stems[stem] |= words(base(n))
        bytes_of[stem] += size[n]
        first[stem] = near[0] if near else n
    dirs = {s: words(' '.join(s.split('/')[-3:-1])) for s in stems}
    seen = Counter(w for s in stems for w in stems[s] | dirs[s])
    result = {}
    for file, (_, _, look) in topics().items():
        score = {}
        for s, own in stems.items():
            total = 0
            for phrase in look:
                want = words(phrase)
                rare = sum(log(1 + len(stems) / (1 + seen[w])) for w in want) / max(1, len(want))
                if want <= own:
                    # a short name says more: "wal.cpp" before "wal_replayer_test_helper.cpp"
                    total += rare * (1 + 2 * len(want) / len(own))
                elif want <= own | dirs[s]:
                    total += rare / 2
            if total:
                score[s] = total * log(1 + bytes_of[s] / 1000)  # small files rarely explain much
        best, per_dir = [], Counter()
        for s in sorted(score, key=lambda s: (-score[s], len(s), s)):
            d = s.rpartition('/')[0]
            if per_dir[d] < 3:       # not eight files from one folder
                per_dir[d] += 1
                best.append(first[s])
            if len(best) == limit:
                break
        result[file] = best

    def pick(pattern, among=None):
        return [n for n in (among or top) if re.search(pattern, n, re.I)]
    folders, whole = Counter(), [n for n in code if '/' in n and not re.search(r'(^|/)include/', n)]
    for n in whole:
        folders[n.split('/')[0]] += 1
    for _ in range(3):           # open a folder that holds a large share of the files
        for d in [d for d, k in folders.items() if k > len(whole) / 4]:
            inside = [n for n in whole if n.startswith(d + '/')]
            if any(n.count('/') > d.count('/') + 1 for n in inside):
                del folders[d]
                for n in inside:
                    folders['/'.join(n.split('/')[:d.count('/') + 2]) if n.count('/') > d.count('/') + 1 else d] += 1
    result['index.html'] = pick(r'^(readme|licen[cs]e|copying|notice)|^(cmakelists|cargo\.toml|go\.mod|pom\.xml|meson|configure|makefile)')[:limit]
    result['source-map.html'] = [d for d, _ in folders.most_common(24)]
    result['contribute.html'] = (pick(r'^(contributing|hacking|makefile)')
                                 + sorted({m[0] for n in names if (m := re.match(r'(src/)?tests?(?=/)', n))})
                                 + pick(r'^\.github/workflows/.*(ci|build|test|main)', names)[:3])[:limit]
    result['core-ideas.html'] = []
    return result


if __name__ == '__main__':
    args = sys.argv[1:]
    commit = 'HEAD'
    if '--commit' in args:
        i = args.index('--commit')
        commit = args[i + 1]
        del args[i:i + 2]
    if not args or args[0] in ('-h', '--help'):
        sys.exit(__doc__)
    known = topics()
    for t in args[1:]:
        if t not in known:
            sys.exit(f'{t} is not a topic. Known: {", ".join(known)}')
    for file, paths in scout(args[0], commit).items():
        if not args[1:] or file in args[1:]:
            print(f'{file}: {", ".join(paths) or "nothing found by name"}')
