# Changelog

## [Unreleased]

## [0.1.0]

### Added

- Eight answer-first rules in one 136-word source file (`src/rules.md`), with a 200-word limit checked by the tests.
- Generated Claude Code output style (`keep-coding-instructions: true`) and skill, plus a Claude Code plugin and marketplace manifest.
- Generated always-on blocks for `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md`.
- `install` and `uninstall` commands that add or remove only a marked block, with `--agent`, `--dry-run` and `--cwd`.
- `lint` command that scores a reply against six deterministic checks, with `--json` and `--min`.
- Benchmark harness: 40 checkable dev tasks, a runner for Anthropic or OpenAI-compatible APIs, and a scorer. Not yet run.
