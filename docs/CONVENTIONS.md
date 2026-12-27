# Moppling: Conventions

## Git

- One branch and pull request per milestone, into `main`. Small conventional commits (`feat:`, `fix:`, `docs:`), each passing its checks.
- Merge when every check passes and the review findings are fixed.

## Checks

- One command runs everything: `scripts/check.sh` (check, lint, tests, website, secret scan). Hooks call the same command, and nothing is merged without it.
- All checks run on this Mac, and so do merges: `git merge --no-ff`, then push. The workflow on GitHub starts only by hand.
- Tests use the fake `claude`. Real runs use the owner's plan, so keep them to the few the success criteria ask for, in a temporary folder with invented files.

## Code

- Follow Blood's own style guide and naming guide for the pinned version.
- Pin exact versions of every dependency.
