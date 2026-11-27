# CI workflows (not yet active)

These GitHub Actions workflows are ready but live here instead of
`.github/workflows/` because the token that created the repository had no
`workflow` scope, and GitHub refuses workflow files pushed without it.

To activate them (one time, as the repository owner):

```sh
gh auth refresh -s workflow
mkdir -p .github && git mv ci/github-workflows .github/workflows
git commit -m "ci: activate workflows" && git push
```

- `gno.yml` runs `gno lint` and `gno test` on every push, with gno v1.8.0
  and dependencies fetched from the Onyx testnet.
- `pages.yml` builds `web/` and deploys it to GitHub Pages. Until it is
  active the site is published from the `gh-pages` branch by
  `scripts/publish-site.sh`; switch the Pages source to "GitHub Actions"
  in the repository settings after activating it.
