# How do I stop Claude Code saying "Great question"?

Switch Claude Code to an output style that bans lead-ins; this repo ships one.

1. Install the plugin:

   ```text
   /plugin marketplace add NHTanvir/answer-first-skill
   /plugin install answer-first-skill@answer-first-skill
   ```

2. Open `/config` and set **Output style** to `answer-first-skill:answer-first`.

The style tells Claude to make its first sentence the answer and to drop preamble, recaps and closers. It keeps Claude Code's coding instructions, so tool use and code quality are unchanged.

To check a reply, save it to a file and run:

```sh
npx github:NHTanvir/answer-first-skill lint reply.md
```

The `answer-first` and `no-closer` checks flag phrases like "Great question", "Sure!" and "Hope this helps". The full list is in `lib/phrases.json`.
