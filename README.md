# answer-first-skill: ADHD-friendly, answer-first output for Claude Code, Codex and Copilot

A 200-word output style that makes any coding agent lead with the answer — plus a linter that proves it did.

```sh
npx github:NHTanvir/answer-first-skill install --agent all
# Claude Code: /config → Output style → answer-first-skill:answer-first
# check a reply: npx github:NHTanvir/answer-first-skill lint reply.md
```

## What it does

Agents often bury the answer under a lead-in, a recap and an offer of more help. This repo ships eight short rules that fix that, in every format your agent reads:

1. Make the first sentence the answer or the next action.
2. Number the steps when there is more than one.
3. Keep lists to five items or fewer.
4. Put anything the reader will copy in a code block.
5. State errors plainly: what failed, why, the fix.
6. Restate context only when the task has changed.
7. No preamble, recap or closer.
8. End with one `Next:` line.

The full wording is in [`src/rules.md`](src/rules.md) (136 words; the tests fail above 200). Everything else is generated from it.

## Install

### Claude Code: output style (always on, no hook)

Install the plugin, then pick the style:

```text
/plugin marketplace add NHTanvir/answer-first-skill
/plugin install answer-first-skill@answer-first-skill
/config
```

In `/config`, set **Output style** to `answer-first-skill:answer-first`. The style keeps Claude Code's coding instructions (`keep-coding-instructions: true`), so only the reply format changes.

The plugin also ships the same rules as a skill (`skills/answer-first/SKILL.md`) if you prefer loading them on demand.

To skip the plugin, copy [`output-styles/answer-first.md`](output-styles/answer-first.md) to `~/.claude/output-styles/` or `.claude/output-styles/` in your project.

### Any agent: instruction-file block

```sh
npx github:NHTanvir/answer-first-skill install --agent all --dry-run
npx github:NHTanvir/answer-first-skill install --agent all
```

| `--agent` | File written | Read by |
| --- | --- | --- |
| `claude` | `CLAUDE.md` | Claude Code |
| `agents` | `AGENTS.md` | Codex CLI, Cursor, OpenCode and other AGENTS.md readers |
| `gemini` | `GEMINI.md` | Gemini CLI |
| `copilot` | `.github/copilot-instructions.md` | GitHub Copilot |

Pass a comma list (`--agent claude,agents`) or `all`. `--cwd <dir>` targets another project. The block sits between `<!-- answer-first-skill:start v0.1.0 -->` and `<!-- answer-first-skill:end -->`; running `install` again replaces it in place, and your own text is never touched.

Remove it with:

```sh
npx github:NHTanvir/answer-first-skill uninstall --agent all
```

Prefer copying by hand? The ready blocks are in [`dist/`](dist/).

## Check replies with `lint`

```sh
npx github:NHTanvir/answer-first-skill lint reply.md
npx github:NHTanvir/answer-first-skill lint --json --min 0.8 replies/*.md
pbpaste | npx github:NHTanvir/answer-first-skill lint -
```

Six deterministic checks, no model involved — the same input always gets the same score:

| Check | Fails when |
| --- | --- |
| `answer-first` | The first line opens with a lead-in such as "Great question" or "Sure!" |
| `no-closer` | A recap or closer appears: "Hope this helps", "Let me know if", "In summary" |
| `list-max-5` | A list has more than five items |
| `numbered-steps` | Steps are written as bullets or a paragraph ("First… Then… Finally…") |
| `commands-fenced` | A shell command sits in plain prose instead of a code block or inline code |
| `ends-with-next` | The reply does not end with exactly one `Next:` line |

Score = checks passed / 6. The exit code is 1 when any file scores below `--min` (default `1`). Banned phrases live in [`lib/phrases.json`](lib/phrases.json). Rules 5 and 6 are not machine-checkable and are not scored.

## Does it hurt correctness?

Not measured yet. [`bench/`](bench/) holds 40 dev questions, each with facts the answer must contain. The runner asks each model every question with and without the rules; the scorer reports required-fact correctness and `lint` score per arm with 95% bootstrap intervals. No model judges another. See [docs/benchmark.md](docs/benchmark.md) — results are **not yet run**.

## Compared with i-have-adhd

[ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) pioneered this idea with ten rules and plugins for six agents. This repo takes a narrower path:

| | answer-first-skill | i-have-adhd |
| --- | --- | --- |
| Rule text | 136 words, 200-word cap enforced in CI | `SKILL.md` of 1,242 words |
| Always-on in Claude Code | Output style, no hook | SessionStart hook that needs Node |
| Other agents | Generated instruction-file blocks | Per-agent plugins |
| Format check | Offline deterministic linter | LLM-judged evals |
| Install | CLI with `--dry-run` and `uninstall` | A prompt the agent interprets |
| Translations | None yet | Yes |

Choose i-have-adhd for its fuller wording, translations and plugin set. More detail in [docs/vs-i-have-adhd.md](docs/vs-i-have-adhd.md).

## FAQ

- [How do I stop Claude Code saying "Great question"?](docs/faq/stop-great-question.md)
- [Skill or output style: which should I use for response format?](docs/faq/skill-or-output-style.md)
- [How do I make an answer style always-on without a hook?](docs/faq/always-on-without-hook.md)
- [Does an answer-first style hurt correctness?](docs/faq/does-it-hurt-correctness.md)
- [How do I check my agent's replies follow the rules?](docs/faq/check-replies.md)

## Development

Node 22 or newer, no runtime dependencies.

```sh
npm ci
npm test
npm run build
npm run lint:md
```

Edit `src/rules.md` or `src/targets.json`, then run `npm run build`; CI fails if generated files are stale.

## License

MIT
