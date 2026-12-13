# Benchmark

**Status: not yet run.** No results are published. This page describes the method so anyone can run it.

## Question

Does adding the answer-first rules change how often a model gets the facts right, and how well it follows the format?

## Method

- **Tasks:** 40 dev questions in [`bench/tasks.jsonl`](../bench/tasks.jsonl). Each has `must_include`: the exact strings a correct answer contains, such as `git reset --soft HEAD~1` or `401`.
- **Arms:** `baseline` (no system prompt) and `answer-first` (the rules from `src/rules.md` as the system prompt).
- **Models:** two, chosen when the run is done; ids and dates are recorded with the results.
- **Correctness:** the share of `must_include` strings found in the reply, case-insensitive. No model judges replies.
- **Format:** the `lint` score of the reply (0 to 1).
- **Uncertainty:** 95% bootstrap intervals, 2,000 resamples, fixed seed.

## Run it

```sh
export ANTHROPIC_API_KEY=...
node bench/run.mjs --models <model-a>,<model-b>
node bench/score.mjs bench/results/<date>.jsonl
```

For an OpenAI-compatible API, set `OPENAI_API_KEY` (and `OPENAI_BASE_URL` if needed) and pass `--provider openai`. Without a key the runner exits with code 2.

## Limits

- Substring matching misses correct answers worded differently; tasks were written so the key string is the natural answer.
- 40 tasks give wide intervals. Treat small differences as noise.
- The format score uses the same rules the `answer-first` arm is told to follow, so that arm is expected to score higher on format. Correctness is the number that matters.

## Results

Not yet run.
