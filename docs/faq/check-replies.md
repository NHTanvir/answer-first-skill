# How do I check my agent's replies follow the rules?

Save the reply as Markdown and run the linter:

```sh
npx github:NHTanvir/answer-first-skill lint reply.md
```

It prints a score from 0 to 1 and one line per finding, with the line number and the check that failed. It runs offline and gives the same result every time.

For scripts and CI:

```sh
npx github:NHTanvir/answer-first-skill lint --json --min 0.8 replies/*.md
```

`--json` prints machine-readable results; the exit code is 1 when any file scores below `--min`. Use `-` as the file name to read from standard input.

The six checks cover rules 1, 2, 3, 4, 7 and 8. Rule 5 (plain error reports) and rule 6 (restate context only when needed) are judgement calls and are not scored.
