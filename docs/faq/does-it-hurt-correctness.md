# Does an answer-first style hurt correctness?

Unknown for this rule set: the benchmark is built but not yet run.

The worry is fair. Asking a model to be brief can cut reasoning it would otherwise write out. Two things in this repo limit that risk:

- The rules shape prose only and say so: code, diffs and tool calls are written as normal.
- The Claude Code output style keeps the built-in coding instructions (`keep-coding-instructions: true`).

The harness in `bench/` measures it directly: 40 dev questions with required facts, asked with and without the rules, scored by string match rather than by another model. See [the benchmark page](../benchmark.md) for the method and how to run it yourself.
