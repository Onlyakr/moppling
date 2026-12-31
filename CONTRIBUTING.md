# Work on Moppling

## Set up

Install what the [README](README.md#build-from-source) lists, and:

- `brew install gitleaks`
- Node 22 or newer, pnpm and Google Chrome, for the website and its tests

Then turn on the hooks, and use your GitHub noreply address, because the checks refuse any other:

```sh
git config core.hooksPath .githooks
git config user.email "<your GitHub noreply address>"
```

## Check

```sh
scripts/check.sh
```

It runs the type check, lint, tests, website tests and secret scan, in about two minutes. The hooks run it too. The tests use stand-ins for Claude Code and Codex, so they cost nothing.

To see a screen without opening the app, run `apps/mac/scripts/bundle.sh`, then `build/preview OUT.png NAME`.

## Change

- Work on a branch, in small commits that start with `feat:`, `fix:` or `docs:`.
- Add a test that fails without your change.
- Put decisions in `packages/core`, and system calls in `apps/mac/app` or `packages/macos`.
- Read [the security rules](docs/SECURITY.md) before you touch agent runs, approvals or stored data.
- Use invented data in tests and pictures.
