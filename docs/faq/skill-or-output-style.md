# Skill or output style: which should I use for response format?

Use an output style for response format in Claude Code; use a skill for task know-how.

- **Output style:** part of the system prompt for every turn. Right for rules that apply to every reply, like "lead with the answer". With `keep-coding-instructions: true`, Claude Code keeps its normal coding guidance.
- **Skill:** loaded when its description matches the task. Right for occasional procedures, like "how we cut a release". A format rule in a skill only applies when the skill is loaded.

This repo ships both, generated from the same rules. Pick the output style unless you only want the rules in some sessions.

Other agents have neither concept; for them, add the rules to the instruction file they always read:

```sh
npx github:NHTanvir/answer-first-skill install --agent agents,gemini,copilot
```
