# AI memory

Raid Lab is developed with several AI agents (Claude Code, Google Antigravity with Gemini, and others). They share what they know in two places:

| What | Where | Who keeps it |
| --- | --- | --- |
| Rules for agents | [AGENTS.md](../AGENTS.md) (read by Claude Code through `CLAUDE.md` and by Gemini/Antigravity through `GEMINI.md`) | the repo |
| Charter, integration status, ADRs & topic notes | [PROJECT.md](PROJECT.md), [PROGRESS.md](PROGRESS.md), [DECISIONS.md](DECISIONS.md) & [docs/decisions/](decisions/README.md) | the repo, reviewed in PRs |
| Session memory: raw observations & cross-CLI handoffs | [ai-memory](https://github.com/akitaonrails/ai-memory) on the developer's machine | ai-memory, automatically |

The repo is the source of truth for decisions. ai-memory remembers sessions and hands work from one agent to the next (quit Claude Code, open Antigravity, and it picks up where the last one stopped). It never writes to the repository.

## Setting up ai-memory (once per machine)

Linux and macOS:

```bash
curl -fsSL https://github.com/akitaonrails/ai-memory/releases/latest/download/install.sh | sh
ai-memory setup
```

Windows (PowerShell):

```powershell
irm https://github.com/akitaonrails/ai-memory/releases/latest/download/install.ps1 | iex
ai-memory setup
```

`ai-memory setup` starts a local server, creates its token in a private file and wires the agents it finds (Claude Code, Antigravity, Gemini CLI, Codex...). It shows the plan and asks first. Restart the agents afterwards. To wire only Antigravity later: `ai-memory install-hooks --agent antigravity-cli --apply`.

Then, from the repository folder, seed the memory from the git history, README and `docs/`:

```bash
ai-memory bootstrap --dry-run   # see what it would read
ai-memory bootstrap
```

## Daily use

- From the repository root, run `ai-memory run antigravity`, `ai-memory run codex` or `ai-memory run claude` for managed resume. Launching a wired agent directly from that same root also routes its session to Raid Lab. Start a new scoped session if the current session opened in a parent directory. Shell commands run in the repo do not change the scope of an already-running agent session.
- Antigravity has no "conversation ended" event. Run `ai-memory finalize-session --agent antigravity-cli` when you finish, or start it with `ai-memory run antigravity`, which does it on exit.
- Run `ai-memory doctor` from the repository root to verify that the resolved scope is `raid-lab/hiagoyanes-raid-lab` and inspect capture coverage. For static memory clients, pass both names explicitly.
- If `ai-memory status` reports queued events because a sandbox cannot access loopback, open a regular terminal and run `ai-memory recover` once the service is reachable. Start the next managed Codex session from the repository root with `ai-memory run codex`. If a handoff is unavailable, read [project status](PROGRESS.md) for the integration baseline and pending checks.

## The marker file

[`.ai-memory.toml`](../.ai-memory.toml) at the repo root declares workspace `raid-lab` and project `hiagoyanes-raid-lab`, turns on the session-start brief, and keeps out of capture: `docs/PROJECT.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, and `docs/decisions/**` (the repo owns them), generated data and icons, build output, `.env` files, and CSV files (Poke Genie exports are personal data). It holds no URL or token.

## When a decision changes

Update the matching file in `docs/decisions/` in the same PR as the code. Don't rely on ai-memory or an agent's own memory for anything the next person or agent must follow.
