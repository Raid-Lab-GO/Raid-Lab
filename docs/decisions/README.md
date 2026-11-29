# Decisions

Why Raid Lab is the way it is: the choices, constraints and preferences that the code alone doesn't explain. Every AI agent working here (Claude Code, Antigravity/Gemini, Codex) reads these before changing what they cover, and so can people.

This folder holds detailed topic notes referenced by the canonical ADR index in [../DECISIONS.md](../DECISIONS.md) and the project charter in [../PROJECT.md](../PROJECT.md). Current verified milestone state and open technical debts live in [../PROGRESS.md](../PROGRESS.md), while cross-agent session memory lives in [ai-memory](../ai-memory.md) on the developer's machine.

| File | Covers |
| --- | --- |
| [product-scope.md](product-scope.md) | What Raid Lab is and isn't: non-commercial, static, bilingual, AI Studio origin |
| [ui-conventions.md](ui-conventions.md) | Hiago's UI rules: "i" tips instead of captions, shared controls, official pt-BR game terms |
| [game-data.md](game-data.md) | Where the game data comes from, fallbacks, and the quirks the data script handles |
| [battle-model.md](battle-model.md) | Which battle numbers are verified in the game master and which are estimates |
| [poke-genie-import.md](poke-genie-import.md) | The Poke Genie CSV import: format facts and mapping rules |
| [security.md](security.md) | Secrets, the Content-Security-Policy, pinned Actions, and what a backend would need |
| [visual-identity.md](visual-identity.md) | The discarded logo work and the trademark constraint |
| [roadmap.md](roadmap.md) | What's done, what's next, and open questions |

## How to write one

- One file per subject. Update the file when a decision changes; don't add a second file on the same subject.
- Each entry says the **decision**, **why**, and **how to apply** it. Date it (YYYY-MM-DD) when the date matters.
- Mark superseded decisions as such instead of deleting them, so the reason for the change stays visible.
- Facts that the code, `git log` or the other docs already record don't belong here; link to them.
- Never put secrets, tokens or anyone's personal data here.
