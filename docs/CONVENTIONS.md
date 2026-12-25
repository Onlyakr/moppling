# Nib: Conventions

## Git

- One branch and pull request per milestone, into `main`. Small conventional commits (`feat:`, `fix:`, `docs:`), each passing its checks.
- Merge when every check passes and the review findings are fixed.

## Checks

- One command runs everything: `scripts/check.sh` (check, lint, tests, website, secret scan). Hooks and CI call the same command.
- macOS checks run on this Mac. CI on GitHub runs only the secret scan, on Linux, because macOS minutes use up a private repository's allowance ten times faster.
- Tests use the fake `claude`. Real runs use the owner's plan, so keep them to the few the success criteria ask for, in a temporary folder with invented files.

## Code

- Follow Blood's own style guide and naming guide for the pinned version.
- Pin exact versions of every dependency.
