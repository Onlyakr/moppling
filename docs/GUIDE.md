# Moppling: Guide

## Use it

- Click the notch, or press Control Option N, to open Moppling. Escape, a click under the notch, or a click in another app closes it.
- **Focus** starts 25 minutes on a task, then 5 of break, and adds up today.
- **Chat** sends a request to Claude Code. Without a folder, Claude can only talk. With one, it can read and edit there, and every edit and command waits for Allow or Deny. The button beside the folder changes that: **Edit files** asks only before commands, and **Auto** before neither. It goes back to asking with another folder and when Moppling starts. Codex reads by command, so commands that Moppling knows only read pass without a question.
- Return sends, and Shift Return starts a new line. A request sent while Moppling still works waits its turn. In an empty field, the up arrow brings back the last request. Command N starts a new chat.
- Paste a picture or a file into the field to send it along.
- Escape or **Stop** ends a run.
- **Files or folder**, the plus button in Chat, takes text files, pictures and PDFs to send along, or a folder for Claude to work in. Files can also be dropped on Moppling. A folder that holds Moppling itself is refused.
- Hold **Hold to talk**, or F5, to speak. macOS must be able to understand the language on the Mac itself. For Thai it could not on the Mac Moppling was built on, so choose English there.
- **Look** changes the monster: pick a character, then dress it part by part.
- **Settings** chooses between Claude and Codex, and holds the shortcut, language, sounds and opening at login. Click the shortcut and press new keys to change it.

To quit, open **Settings** and press **Quit Moppling**, or press Command Q while Moppling is open.

## Work on it

You need what the [README](../README.md#install) lists, and:

- `python3`, which comes with Xcode's command line tools, for the tests
- `brew install gitleaks`
- Node 22 or newer, pnpm and Google Chrome, for the website and its tests

```sh
git config core.hooksPath .githooks
git config user.email "<your GitHub noreply address>"
```

`scripts/check.sh` runs every check. `apps/mac/scripts/measure.sh` measures its cost. `build/preview OUT.png NAME` renders a screen without opening the app. The `mac` workflow at GitHub, started by hand, tests and opens the app on macOS 15 and 26.

The website is in [apps/web](../apps/web/README.md).

- How it looks: [DESIGN.md](../DESIGN.md)
- How it stays safe: [SECURITY.md](SECURITY.md)
- How it is put together: [ARCHITECTURE.md](ARCHITECTURE.md)
