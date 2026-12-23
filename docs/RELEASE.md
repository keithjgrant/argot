# Releasing

Publish **`argot-css`** from a version that already landed on `main` via PR.
Tags mark release intent; not every merge to `main` ships to npm.

## 1. Release PR

1. Branch from up-to-date `main`.
2. Bump the package version (no commit/tag from npm):

   ```bash
   npm version patch|minor|major --no-git-tag-version
   ```

   While on `0.x`, use **patch** for fixes, **minor** for features or breaking
   changes you still want before `1.0`. Document breaks in the notes.

3. Update release notes for what consumers get. Prefer a blog post under
   `website/content/blog/`.
4. Open a PR, wait for CI, merge to `main`.

`preversion` / `prepublishOnly` run `checks` (build, eslint, tests). Prefer
relying on PR CI as well.

## 2. Tag

```bash
git checkout main && git pull
git tag -a X.Y.Z -m "X.Y.Z"
git push origin X.Y.Z
```

Use the same `X.Y.Z` as `package.json`.

## 3. Publish

From a clean `main` at that version:

```bash
npm publish
```

Lifecycle hooks rebuild `dist/` (`prepack`) and run `checks` (`prepublishOnly`).
No separate `npm run build` is required.

Optional: create a GitHub Release from the tag with the same notes.

## 4. Merge to release branch

PR from `main` to `release/0.x` to update live website.

## Notes

- Skip a release PR for docs/website-only work that does not change the npm
  package (`bin/`, `dist/` sources, `tokens/`, `templates/`).
- Do not bump version with a direct push to `main`.
- Do not publish untagged commits from a dirty or non-`main` tree.
