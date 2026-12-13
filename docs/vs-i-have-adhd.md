# answer-first-skill vs i-have-adhd

[ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) is the project that made answer-first replies popular. Its ten rules — lead with the next action, number steps, one next step, cap lists at five, no preamble, recap or closers — are the basis for the eight rules here. Credit to its authors.

## Where the two differ

| | answer-first-skill | i-have-adhd |
| --- | --- | --- |
| Rule text size | 136 words; tests fail above 200 | `SKILL.md` is 1,242 words |
| Always-on in Claude Code | Output style with `keep-coding-instructions: true` | SessionStart hook that needs Node |
| Other agents | Marked blocks for `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, Copilot | Plugins for Codex, Cursor, OpenCode, Copilot, Devin |
| Install | `install` / `uninstall` CLI with `--dry-run` | A prompt that asks the agent to install it |
| Format check | Deterministic offline linter | Evals judged by a model |
| Benchmark | Harness for 40 tasks, two arms, two models; not yet run | `evals/RESULTS.md`: 14 cases, one model |
| Translations | None | Yes |
| Windows | Pure Node, Windows in the CI matrix | Open issue about Windows test failures |

## Open issues on i-have-adhd this project responds to

- #187 and #137 ask for an output style instead of a long skill.
- #221 reports the always-on hook cannot run without Node.
- #4 asks for benchmarks on whether the rules hurt model performance.
- #193 asks for a unified, reversible install across agents.
- #267 asks for a rule that copyable text goes in a code block.

## When to pick which

Pick **answer-first-skill** for the smallest always-on rule set and a checker you can run in CI. Pick **i-have-adhd** for its fuller wording, translations and native plugins for more agents.
