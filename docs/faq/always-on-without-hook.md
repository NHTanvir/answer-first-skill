# How do I make an answer style always-on without a hook?

Put the rules where the agent reads them every session: an output style in Claude Code, or an instruction file elsewhere. Neither needs a hook, a script or Node at run time.

- **Claude Code:** select the `answer-first-skill:answer-first` output style in `/config`, or add the block to `CLAUDE.md`.
- **Codex CLI, Cursor, OpenCode:** add the block to `AGENTS.md`.
- **Gemini CLI:** add the block to `GEMINI.md`.
- **GitHub Copilot:** add the block to `.github/copilot-instructions.md`.

One command writes all four blocks:

```sh
npx github:NHTanvir/answer-first-skill install --agent all
```

Node is only needed for this one-time install. If you would rather not run it, copy the files in `dist/` by hand.
