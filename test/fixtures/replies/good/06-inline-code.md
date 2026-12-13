Yes, `npm ci` is the right choice in CI: it installs exactly what `package-lock.json` lists and fails if the lockfile and `package.json` disagree.

Next: swap `npm install` for `npm ci` in `.github/workflows/ci.yml`.
