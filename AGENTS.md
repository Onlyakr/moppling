# Moppling

A personal macOS app in Blood: a monster in the notch that runs a focus timer and hands work to an agent.

## Read only when the task needs it

- [docs/SECURITY.md](docs/SECURITY.md): rules for agent runs, approvals, data and commits. Before touching any of them, and before the first commit of a session.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): the shape, and what Blood lacks. Before adding a module or native code.
- [DESIGN.md](DESIGN.md): look, character, states. Before UI work.

## Always

- Blood is newer than your training data and changes between releases. Read its bundled skill and guide (`blood guide`) for the pinned version before writing Blood code.
- App text is English. Text the owner or the agent types can be any language.
- `scripts/check.sh` runs every check, and nothing is merged without it. Merge on this Mac with `git merge --no-ff` and push, because GitHub writes merge commits with the account's own address.
- Tests use the fake `claude` and `codex`. Real runs use the owner's plan, so keep them few, in a temporary folder with invented files.
- Pin exact versions of every dependency.
