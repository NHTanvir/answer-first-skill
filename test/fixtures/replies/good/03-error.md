The build failed because `lib/config.mjs` imports `node:fs/promise`, which does not exist; the module is `node:fs/promises`.

```js
import { readFile } from 'node:fs/promises';
```

Next: rerun the build.
