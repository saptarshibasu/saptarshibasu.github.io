"""One branch for each conversation, and a pull request when the owner asks, so that sessions can run in parallel.

Usage: python tools/branch.py start <name> [--new]
                                               make a branch, and print the folder to work in
       python tools/branch.py list             the work in progress, where to see it, and files that two branches change
       python tools/branch.py show [<branch>]  let the owner see a branch in the main folder, if nobody works there
       python tools/branch.py update           bring the main folder up to date, if nobody works in it
       python tools/branch.py pr --title "..." [--body <file>]
                                               add the newest main branch, run all checks, push, open the pull request
       python tools/branch.py clean            remove the folders and branches that are merged

If the main folder has a branch that is not merged, "start" stops: a conversation continues on the branch that it
made. --new is for another conversation, or if the owner asks for a second branch.

The first piece of work is in the main folder, which switches to its branch: the owner sees it there before
the merge. If the branch there is finished and only waits for the owner, the new branch continues from it in the
main folder, so the owner sees both. Only if work there is not finished, "start" makes a separate folder in
.claude/worktrees/, which git ignores.

A session with its own folder keeps its branch there. The main folder then shows the newest commit of this branch,
without being on the branch: the hook after each commit does it, and also "pr". It never does this while the main
folder has another branch or changes that are not committed. "show" does it by hand, for example to see another branch.

After the merge the main folder goes back to the newest main branch: "start", "clean", "update"
and status.py do this. "pr" can be repeated after more commits: it updates the same pull request. It never merges: the owner does. It opens the request with the GitHub CLI
"gh". If gh is not installed or not signed in, it says so and prints an address to open. Needs only
Python and git.
"""
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlencode

sys.dont_write_bytecode = True
from source import ROOT  # noqa: E402


def git(*args, cwd=ROOT, need=True):
    out = subprocess.run(['git', '-C', str(cwd), *args], capture_output=True)
    if out.returncode and need:
        sys.exit(f'git {args[0]} failed:\n' + (out.stderr or out.stdout).decode('utf-8', 'replace').strip())
    return '' if out.returncode else out.stdout.decode('utf-8', 'replace').strip()


def main_name():
    return git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD', need=False).removeprefix('origin/') or 'master'


def main_folder():
    return Path(git('worktree', 'list', '--porcelain').splitlines()[0].removeprefix('worktree '))


def worktrees():
    """branch -> its folder"""
    text = git('worktree', 'list', '--porcelain')
    return {b: Path(f) for f, b in re.findall(r'^worktree (.*)\n(?:.+\n)*?branch refs/heads/(.*)$', text, re.M)}


def shown():
    """The branch that the main folder shows without being on it. '' if there is none, or if something changed there."""
    name, _, commit = git('config', 'site.shown', need=False).partition(' ')
    folder = main_folder()
    return name if name and not git('branch', '--show-current', cwd=folder) and git('rev-parse', 'HEAD', cwd=folder) == commit else ''


def view(branch, hook=False):
    """Shows a branch of another folder in the main folder. The owner opens index.html there. True if it is there now."""
    main, folder = main_name(), main_folder()
    page = (folder / 'index.html').as_posix()
    if git('branch', '--show-current', cwd=folder) == branch:
        return print(f'The main folder is on {branch}: {page}') or True
    if not git('rev-parse', '--verify', '-q', f'refs/heads/{branch}', need=False):
        sys.exit(f'There is no branch {branch} here: python tools/branch.py list')
    update(quiet=True)
    here, before = git('branch', '--show-current', cwd=folder), shown()
    own = worktrees().get(branch)
    reason = ('has changes that are not committed' if git('status', '--short', cwd=folder) else
              f'is on {here}, the work of another session' if here and here != main else
              'is on a commit without a branch' if not here and not before else
              f'has commits on {main} that are not on GitHub' if here and git('rev-list', '--count', f'origin/{main}..{main}', need=False) != '0' else
              f'shows {before}. To see this branch there: python tools/branch.py show {branch}' if hook and before not in ('', branch) else '')
    if reason:
        print(f'The owner does not see {branch} in the main folder, which {reason}.'
              + (f'\nTell the owner to open {(own / "index.html").as_posix()}' if own else ''))
        return False
    git('switch', '-q', '--detach', branch, cwd=folder)
    git('config', '--local', 'site.shown', f'{branch} {git("rev-parse", branch)}')
    print(f'The main folder shows {branch}: {page}' + (f'\nBefore, it showed {before}.' if before not in ('', branch) else ''))
    return True


def fetch():
    if subprocess.run(['git', '-C', str(ROOT), 'fetch', '-q', '--prune', 'origin']).returncode:
        print('Cannot reach GitHub: this uses what was fetched last.')


def find_gh():
    """The GitHub CLI. A program that started before the installation does not have it on its PATH."""
    usual = [Path(os.environ.get('ProgramFiles', 'C:/Program Files')) / 'GitHub CLI/gh.exe',
             Path('/opt/homebrew/bin/gh'), Path('/usr/local/bin/gh')]
    return shutil.which('gh') or next((str(p) for p in usual if p.exists()), None)


def open_request(main, branch, title, body):
    """The address of the open pull request of this branch, made now if there is none. '' if gh cannot do it."""
    program = find_gh()
    if not program:
        return print('The GitHub CLI is not installed. guides/branches.md says how.') or ''

    def gh(*args, text=None):
        done = subprocess.run([program, *args], cwd=ROOT, capture_output=True, input=text and text.encode())
        return done.returncode, done.stdout.decode('utf-8', 'replace').strip(), done.stderr.decode('utf-8', 'replace').strip()

    if gh('auth', 'status')[0]:
        return print('The GitHub CLI is not signed in. The owner must run: gh auth login') or ''
    code, url, error = gh('pr', 'list', '--head', branch, '--state', 'open', '--json', 'url', '--jq', '.[0].url')
    if code == 0 and not url:
        code, out, error = gh('pr', 'create', '--base', main, '--head', branch, '--title', title, '--body-file', '-', text=body)
        url = ''.join(re.findall(r'https://\S+/pull/\d+', out)[:1])
    elif code == 0 and '--body' in sys.argv:
        # after more commits: the new title and text
        code, _, error = gh('pr', 'edit', url, '--title', title, '--body-file', '-', text=body)
    if code or not url:
        return print('gh could not open the pull request: ' + error[:300]) or ''
    return url


def files(branch, base):
    return set(git('diff', '--name-only', f'{base}...{branch}', need=False).splitlines())


def requests():
    """The merged pull requests on GitHub: [(branch, its last commit)]. Read once, and only if git alone cannot tell."""
    if not hasattr(requests, 'found'):
        program, requests.found = find_gh(), []
        if program:
            done = subprocess.run([program, 'pr', 'list', '--state', 'merged', '--limit', '100', '--json', 'headRefName,headRefOid',
                                   '--jq', '.[] | .headRefName + " " + .headRefOid'], cwd=ROOT, capture_output=True)
            requests.found = [tuple(x.split()) for x in done.stdout.decode('utf-8', 'replace').splitlines()] if not done.returncode else []
    return requests.found


def merged(branch, base):
    """True if the branch was pushed and merging it would change nothing: also after a squash merge.
    If others changed the same lines later, git cannot tell. Then the pull request on GitHub does."""
    if not branch.startswith('origin/') and not git('config', f'branch.{branch}.merge', need=False):
        return False    # never pushed: new, or not finished
    if git('merge-tree', '--write-tree', base, branch, need=False) == git('rev-parse', f'{base}^{{tree}}'):
        return True
    if branch.startswith('origin/') or git('for-each-ref', '--format=%(upstream:track)', f'refs/heads/{branch}') != '[gone]':
        return False
    tip = git('rev-parse', branch)
    return any(name == branch and (last == tip or git('merge-base', tip, last, need=False) == tip) for name, last in requests())


def work():
    """[(branch, folder or None, commits, changed files, uncommitted files)], without the main branch"""
    main, found = main_name(), []
    base = f'origin/{main}'
    folders = worktrees()
    local = git('for-each-ref', '--format=%(refname:short)', 'refs/heads').splitlines()
    remote = [b.removeprefix('origin/') for b in git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin').splitlines()]
    for branch in local + [f'origin/{b}' for b in remote if b not in (*local, main, 'HEAD', 'origin')]:
        if branch == main:
            continue
        folder = folders.get(branch)
        open_files = [x.split(maxsplit=1)[1] for x in git('status', '--short', cwd=folder, need=False).splitlines()] if folder and folder.exists() else []
        count = git('rev-list', '--count', f'{base}..{branch}', need=False)
        found.append((branch, folder, int(count or 0), files(branch, base), open_files))
    return found


def waiting(folder):
    """The branch of the main folder if it is finished: all of it is committed and pushed. '' if somebody still works on it."""
    here = git('branch', '--show-current', cwd=folder) or shown()
    if not here or here == main_name() or git('status', '--short', cwd=folder):
        return ''
    pushed = git('rev-parse', '--verify', '-q', f'refs/remotes/origin/{here}', need=False)
    return here if pushed and pushed == git('rev-parse', here) == git('rev-parse', 'HEAD', cwd=folder) else ''


def update(quiet=False):
    """The main folder on the newest main branch, if its own branch is merged and it has no changes. False if it is in use."""
    main, folder = main_name(), main_folder()
    base, seen = f'origin/{main}', shown()
    here = git('branch', '--show-current', cwd=folder) or seen
    if seen and not git('rev-parse', '--verify', '-q', f'refs/heads/{seen}', need=False):
        here = main    # the shown branch was removed: go back
    elif here != main and not (here and merged(here, base)):
        return False
    if git('status', '--short', cwd=folder):
        if not quiet:
            print(f'The main folder has changes that are not committed, so it stays as it is: {folder.as_posix()}')
        return False
    if git('branch', '--show-current', cwd=folder) != main:
        git('switch', '-q', main, cwd=folder)
        git('config', '--local', '--unset', 'site.shown', need=False)
        print(f'{seen or here} is {"merged" if here != main else "removed"}. The main folder is on {main} again.')
    if git('rev-list', '--count', f'{main}..{base}') != '0':
        if git('rev-list', '--count', f'{base}..{main}') != '0':
            print(f'{main} here and on GitHub both have new commits. Nothing was changed.')
        else:
            git('merge', '-q', '--ff-only', base, cwd=folder)
            print(f'The main folder has the newest {main}.')
    return True


def start(name, new=False):
    main, here = main_name(), git('branch', '--show-current')
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)?', name):
        sys.exit('Use a short name of lower-case letters, digits and hyphens, for example fix-tabs.')
    if ROOT.resolve() != main_folder().resolve() and here and here != main:
        return print(f'This session has its own folder already, on the branch {here}. Work here.\n'
                     'After each commit the owner sees it in the main folder, if nobody works there. The hook says if not.')
    fetch()
    base = f'origin/{main}'
    if git('rev-parse', '--verify', '-q', f'refs/heads/{name}', need=False):
        sys.exit(f'The branch {name} exists: python tools/branch.py list')
    if ROOT.resolve() != main_folder().resolve() and not here:
        # some assistants give a session its own folder, but no branch
        own = git('status', '--short') or git('rev-list', '--count', f'{base}..HEAD') != '0'
        git('switch', '-q', '--no-track', '-c', name, *([] if own else [base]))
        print(f'Branch {name}, in the folder that this session already has:\n{ROOT.as_posix()}\nChange files only there.'
              + (' It keeps the changes that were here.' if own else ''))
        return show(overlap=False, but=name)
    ahead = int(git('rev-list', '--count', f'{base}..{main}', need=False) or 0)
    if ahead:
        print(f'{main} here has {ahead} commits that are not on GitHub. The new branch, and its pull request, include them.')
        if git('rev-list', '--count', f'{main}..{base}') != '0':
            sys.exit(f'GitHub has other commits too. Bring {main} up to date first.')
        base = main
    if update():
        # no other work there: the owner sees this branch in the main folder
        git('switch', '-q', '--no-track', '-c', name, base, cwd=main_folder())
        print(f'Branch {name}, in the main folder:\n{main_folder().as_posix()}\nWork there. The owner sees it in index.html of that folder.')
        return show(overlap=False, but=name)
    there, seen = git('branch', '--show-current', cwd=main_folder()), shown()
    if not new and there != main and not seen:
        sys.exit(f'No branch was made. The main folder is on {there or "no branch"}, which is not merged.\n'
                 f'If this conversation made that branch, go on there, also for a different subject: {main_folder().as_posix()}\n'
                 f'If another one made it, or the owner asks for a second branch: python tools/branch.py start {name} --new')
    before = waiting(main_folder())
    if before:
        git('config', '--local', '--unset', 'site.shown', need=False)
        git('switch', '-q', '--no-track', '-c', name, cwd=main_folder())
        print(f'Branch {name}, in the main folder:\n{main_folder().as_posix()}\nWork there. The owner sees it in index.html of that folder.\n'
              f'It continues from {before}, which is not merged yet, so its pull request includes that work. Say so in the body.')
        return show(overlap=False, but=name)
    folder = main_folder() / '.claude/worktrees' / name.replace('/', '-')
    git('worktree', 'add', '-q', '--no-track', '-b', name, str(folder), base)
    print(f'The main folder has work that is not finished, so {name} has its own folder:\n{folder.as_posix()}\nChange files only there. '
          'After each commit, the hook says if the owner sees it in the main folder. If not, tell them the full path of the changed page.')
    show(overlap=False, but=name)


def show(overlap=True, but=''):
    seen = shown()
    if seen:
        print(f'The main folder shows {seen}, which has its own folder.')
    all_work = [w for w in work() if w[0] != but and not (w[0].startswith('origin/') and merged(w[0], f'origin/{main_name()}'))]
    if not all_work:
        return print('No other work in progress.')
    base = f'origin/{main_name()}'
    for branch, folder, count, changed, open_files in all_work:
        state = 'merged: remove it with "clean"' if merged(branch, base) else f'{count} commits, {len(changed)} files changed'
        print(f'{branch}: {state}' + (f', {len(open_files)} not committed' if open_files else ''))
        areas = sorted({f.split('/')[0] + ('/' if '/' in f else '') for f in changed | set(open_files)})
        if areas and 'merged' not in state:
            print(f'    in {", ".join(areas)}')
        if folder and 'merged' not in state:
            print(f'    see it: {(folder / "index.html").as_posix()}')
    if not overlap:
        return
    for i, one in enumerate(all_work):
        for two in all_work[i + 1:]:
            if git('merge-base', one[0], two[0], need=False) in (git('rev-parse', one[0]), git('rev-parse', two[0])):
                continue    # one continues from the other
            both = (one[3] | set(one[4])) & (two[3] | set(two[4]))
            if both and not merged(one[0], base) and not merged(two[0], base):
                print(f'Both {one[0]} and {two[0]} change: {", ".join(sorted(both)[:8])}' + (' ...' if len(both) > 8 else ''))


def pr(args):
    title = args[args.index('--title') + 1] if '--title' in args[:-1] else ''
    body = Path(args[args.index('--body') + 1]).read_text(encoding='utf-8') if '--body' in args[:-1] else ''
    if not title:
        sys.exit(__doc__)
    main, branch = main_name(), git('branch', '--show-current')
    if not branch or branch == main:
        sys.exit(f'You are on {branch or "no branch"}. Start one: python tools/branch.py start <name>')
    if git('status', '--short'):
        sys.exit('Commit your changes first.')
    fetch()
    base = f'origin/{main}'
    if git('rev-list', '--count', f'{base}..HEAD') == '0':
        sys.exit('This branch has no commits of its own.')
    if git('rev-list', '--count', f'HEAD..{base}') != '0':
        print(f'Adding the newest {main} to this branch.')
        if subprocess.run(['git', '-C', str(ROOT), 'merge', '-q', '--no-edit', base], capture_output=True).returncode:
            sys.exit('Both sides changed the same lines in: ' + ', '.join(git('diff', '--name-only', '--diff-filter=U').splitlines())
                     + '\nCorrect them, commit, and run this again. guides/branches.md says how.')
    for tool in ('check.py', 'prose.py', 'layout.py'):
        done = subprocess.run([sys.executable, str(ROOT / 'tools' / tool)], capture_output=True, cwd=ROOT)
        if done.returncode:
            sys.exit(f'{tool} found problems, so nothing was pushed:\n' + (done.stdout + done.stderr).decode('utf-8', 'replace')[-3000:])
        print(f'{tool}: passed')
    git('push', '-q', '-u', 'origin', branch)
    print(f'Pushed {branch}.')
    view(branch)
    body = body or '\n'.join('- ' + x for x in git('log', '--no-merges', '--reverse', '--format=%s', f'{base}..HEAD').splitlines())
    url = open_request(main, branch, title, body)
    if url:
        return print('Pull request: ' + url)
    repo = re.sub(r'^(https://[^/]*/|git@[^:]*:)|\.git$', '', git('remote', 'get-url', 'origin'))
    print('Open this address and choose "Create pull request" (if one is open already, it is updated):\n'
          f'https://github.com/{repo}/compare/{main}...{branch}?' + urlencode({'quick_pull': 1, 'title': title, 'body': body[:4000]}))


def clean():
    fetch()
    update()
    base, folders, here = f'origin/{main_name()}', worktrees(), git('branch', '--show-current')
    count = 0
    for branch, _, _, _, open_files in work():
        if branch.startswith('origin/') or not merged(branch, base):
            continue
        if branch == here or open_files:
            print(f'{branch} is merged, but ' + ('this session uses it.' if branch == here else 'has uncommitted files. Kept.'))
            continue
        if branch in folders and main_folder().resolve() / '.claude/worktrees' not in folders[branch].resolve().parents:
            print(f'{branch} is merged, but another program made its folder. Remove it there: {folders[branch]}')
            continue
        if branch in folders:
            done = subprocess.run(['git', '-C', str(ROOT), 'worktree', 'remove', str(folders[branch])], capture_output=True)
            if done.returncode:
                print(f'{branch}: its folder is in use, so it was kept. Close the session that uses it.')
                continue
        git('branch', '-q', '-D', branch)
        print(f'Removed {branch}.')
        count += 1
    print(f'{count} removed.')


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    if args[:1] == ['start'] and (len(args) == 2 or args[2:] == ['--new']):
        start(args[1], len(args) == 3)
    elif args == ['list']:
        show()
    elif args[:1] == ['pr']:
        pr(args[1:])
    elif args == ['show', '--hook']:
        # git gives its hooks variables that point to the folder of the commit
        for name in [n for n in os.environ if n.startswith('GIT_')]:
            del os.environ[name]
        here = git('branch', '--show-current')
        if here and ROOT.resolve() != main_folder().resolve():
            view(here, hook=True)
    elif args[:1] == ['show'] and len(args) < 3:
        fetch()
        view(args[1] if len(args) == 2 else git('branch', '--show-current') or sys.exit('This folder has no branch: name one.'))
    elif args == ['clean']:
        clean()
    elif args == ['update']:
        fetch()
        if not update():
            show(overlap=False)
    else:
        sys.exit(__doc__)
