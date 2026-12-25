# Nubbin

A small monster that lives in the Mac's notch, keeps your focus time, and passes work to Claude Code or Codex.

Personal project, written in [Blood](https://github.com/anomalyco/blood) 0.0.23, for macOS 15 or newer on Apple silicon.

## Build and open it

You need:

- Xcode's command line tools, which also bring the `python3` the tests use
- Blood 0.0.23: read [its installer](https://github.com/anomalyco/blood/blob/v0.0.23/tools/install/install.sh), then run `sh install.sh --version 0.0.23`
- `brew install gitleaks`
- Node 22 or newer, pnpm and Google Chrome, for the website and its tests
- Claude Code, signed in to your own plan, or Codex with a ChatGPT account

```sh
git config core.hooksPath .githooks
git config user.email "<your GitHub noreply address>"
apps/mac/scripts/bundle.sh
open build/Nubbin.app
```

To keep it, copy `build/Nubbin.app` to your Applications folder and open it there. Nubbin refuses to let Claude work in a folder that holds Nubbin itself.

## Use it

- Click the notch, or press Control Option N, to open Nubbin. Escape, a click under the notch, or a click in another app closes it.
- **Focus** starts 25 minutes on a task, then 5 of break, and adds up today.
- **Chat** sends a request to Claude Code. Without a folder, Claude can only talk. With one, it can read and edit there, and every edit and command waits for Allow or Deny. The button beside the folder changes that: **Edit files** asks only before commands, and **Auto** before neither. It goes back to asking with another folder and when Nubbin starts.
- Return sends, and Shift Return starts a new line. A request sent while Nubbin still works waits its turn. In an empty field, the up arrow brings back the last request. Command N starts a new chat.
- Paste a picture or a file into the field to send it along.
- Escape or **Stop** ends a run.
- **Files or folder**, the plus button in Chat, takes text files, pictures and PDFs to send along, or a folder for Claude to work in. Files can also be dropped on Nubbin.
- Hold **Hold to talk**, or F5, to speak. macOS must be able to understand the language on the Mac itself. For Thai it could not on the Mac Nubbin was built on, so choose English there.
- **Look** changes the monster: pick a character, then dress it part by part.
- **Settings** chooses between Claude and Codex, and holds the shortcut, language, sounds and opening at login. Click the shortcut and press new keys to change it.

To quit, open **Settings** and press **Quit Nubbin**, or press Command Q while Nubbin is open.

## Work on it

`scripts/check.sh` runs every check. `apps/mac/scripts/measure.sh` measures its cost. `build/preview OUT.png NAME` renders a screen without opening the app.

The website is in [apps/web](apps/web/README.md).

- What it is for: [docs/BRIEF.md](docs/BRIEF.md)
- How it looks: [DESIGN.md](DESIGN.md)
- How it stays safe: [docs/SECURITY.md](docs/SECURITY.md)
- What was decided, and the evidence: [docs/PLAN.md](docs/PLAN.md)
