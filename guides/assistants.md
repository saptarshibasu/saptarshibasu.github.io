# Work with any coding assistant

The instructions, scripts and checks are the same for every assistant. All rules are in `AGENTS.md` and the
guides, and the git hook and GitHub check the work of all of them. Only this file is about their differences.

## What each one reads

| | Claude Code | OpenAI Codex | Google Antigravity |
|---|---|---|---|
| Instructions | `CLAUDE.md`, which includes `AGENTS.md` | `AGENTS.md` | `AGENTS.md` |
| Skill, in | `.claude/skills/` | `.agents/skills/` | `.agents/skills/` |
| To start the skill | `/document-database <name>` | `$document-database <name>` | `/document-database <name>` |
| State of the work at the start | a hook prints it | `AGENTS.md` asks for it | `AGENTS.md` asks for it |

The skill is only a shortcut. "Document X" or "update X" in plain words does the same.

## For the owner: set it up once

1. In the repository: `git config core.hooksPath tools/hooks`. Then sign in to GitHub with `gh auth login`.
2. Open the **main folder** of the repository in the assistant, not a folder above it or below it. The
   work is there, and the folders of other sessions are inside it, in `.claude/worktrees/`.
3. Trust the project if the assistant asks.
4. Let it use the network for this work. Without this it asks each time.
   - **Codex:** in your own `~/.codex/config.toml`:
     ```
     [sandbox_workspace_write]
     network_access = true
     ```
     This applies to all your projects. Codex still asks before it writes to `.git`, so it asks for each commit.
   - **Antigravity:** choose in its permission settings what it can do without a question. If its terminal
     sandbox is on, add `github.com` to the sites that it can read.

You can use several assistants at the same time. Each session has its own branch, and
`python tools/branch.py list` shows the work of all of them.

## For the assistant: what the scripts need

| Command | Needs |
|---|---|
| `git commit`, `branch.py start`, `show` and `clean` | to write in `.git` of the main folder |
| `branch.py`, `source.py`, `scout.py`, `new_db.py`, `changes.py`, `check.py` | the network, for GitHub |
| `source.py`, `run.py`, a build | to write in the temporary folder of the system, or in the folders in `DATABASE_SOURCES` and `DATABASE_BUILDS` |
| `layout.py`, `page.py`, the git hook | to start Chrome or Edge without a window |

If one fails because of a sandbox or a missing permission, ask to run the same command with permission. Never
skip the hook, copy the source into this repository, or write in the owner's clones to avoid the question.

- **Your tool made a folder for this session already:** run `python tools/branch.py start <name>` there. It makes
  the branch in that folder. The owner does not look there: after each change, `python tools/branch.py show`
  puts it in the main folder.
- **You cannot change the folder of the session:** use full paths for files, and start each command with a change
  to the folder of the branch.

## If you change these files

- Put instructions in `AGENTS.md` or a guide, never in a file that only one assistant reads. `CLAUDE.md` has one
  line, which includes `AGENTS.md`. Do not add a file of the same type for another assistant.
- Keep `AGENTS.md` under 20,000 bytes: some assistants ignore the rest of a longer file.
- A skill only points to a guide. Its file is the same in `.claude/skills/` and `.agents/skills/`: `check.py`
  compares them.
