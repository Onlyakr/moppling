# Moppling

[![Moppling drops out of the notch, times a task, asks before it saves a file, skips a song, and shows its six characters](docs/media/moppling.webp)](docs/media/moppling.mp4)

A small monster that lives in your Mac's notch. It times your focus, hands work to an AI agent, and asks before it changes anything.

**[Watch the film](docs/media/moppling.mp4)** (52 seconds, with sound)

## Why

The notch takes the best spot on the screen and does nothing with it. Meanwhile, a focus timer hides in a tab, and a small job for an AI agent means opening a terminal and watching it.

Moppling puts both in the notch, one click or one shortcut away, and gets out of the way when it is done.

## What it does

- **Keeps time.** Name a task, get 25 minutes of focus and 5 of break. The notch shows what is left, and the day adds up.
- **Gets things done.** Ask in any language. It works in the one folder you pick, through Claude Code or Codex with your own account.
- **Asks first.** It shows the exact command or the exact lines before anything changes. No answer means no. You can let it edit files, or do both, for that folder.
- **Skips the bad song.** It shows what Spotify plays, with previous, pause and next.
- **Looks how you like.** Six characters, or your own mix of shape, eyes, color and extra. Their faces say what is going on.

## How it is built

| Part | Choice | Why |
|---|---|---|
| App | [Blood](https://github.com/anomalyco/blood), a young language | To find out if it can carry a real Mac app. Where it could not, a small Objective-C shim fills in |
| Agents | The official `claude` and `codex` programs, unchanged | Moppling never sees a password or a key |
| Safety | A sandbox, one folder, and a question before each edit and command, unless you choose otherwise | What a model writes is treated as untrusted. [The rules](docs/SECURITY.md) |
| Website | [Astro](apps/web/README.md) | Films and pictures of the real app |

## How it turned out

Measured on an Apple M4. The evidence for each milestone is in [the plan](docs/PLAN.md).

| | Target | Result |
|---|---|---|
| Processor while idle | under 1% | [0.55 to 0.60%](docs/evidence/m6.md) |
| Memory | under 150 MB | [80 MB](docs/evidence/m6.md) |
| Work per frame while it opens | under 16.7 ms | [1.6 ms, though 2 to 3% of frames came late](docs/evidence/m6.md) |
| Critical or high security findings left open | 0 | [0](docs/evidence/m13.md). The last review found two, and both are fixed |

What was hard, and what it taught:

- **An allowed step can still go wrong.** Codex wrote an approved patch outside the folder, so Moppling checks each path itself.
- **Reviews by an agent that did not write the code paid off.** One found that a wrapped line looked the same as a new command in a question. Lines are numbered now.
- **A new language costs time in unexpected places.** Text input, focus and the notch row all needed native code.

## Install

There is no download yet, so build it once. You need a Mac with Apple silicon and macOS 15 or newer, though it has only been run on macOS 27. You also need Xcode's command line tools, [uv](https://docs.astral.sh/uv/) and Blood 0.0.23: read [its installer](https://github.com/anomalyco/blood/blob/v0.0.23/tools/install/install.sh), then run `sh install.sh --version 0.0.23`.

1. Run `apps/mac/scripts/dmg.sh`. It makes `build/Moppling.dmg`.
2. Open the DMG and drag Moppling into Applications.
3. Open it. On another Mac, macOS blocks it the first time, because it is not in Apple's paid program. Go to **System Settings > Privacy & Security** and click **Open Anyway**.

### Connect an agent

The timer works right away. To hand over work, set up one of these first:

- **Claude.** Install [Claude Code](https://code.claude.com/docs/en/setup), run `claude` once in Terminal and sign in. Moppling uses that sign-in.
- **Codex.** Install [Codex](https://developers.openai.com/codex/cli). At your first request, a page opens in your browser to sign in with ChatGPT. Moppling keeps this sign-in apart from your own Codex.

Moppling finds them where their installers, Homebrew and npm usually put them.

API keys are off, because they are billed apart from a plan. To use one, turn on **Allow API keys** in Settings, then give the key to the agent itself. Moppling never asks for it:

- **Claude.** Sign in to Claude Code with a Claude Console account.
- **Codex.** Run this in Terminal, paste the key, and press Return and Control D:

  ```sh
  CODEX_HOME="$HOME/Library/Application Support/Moppling/codex" codex login --with-api-key
  ```

To remove Moppling, quit it, then delete the app and `~/Library/Application Support/Moppling`.

## Use

Click the notch, or press Control Option N. Escape closes it. [The guide](docs/GUIDE.md) has the rest.

## Status

It does what I need, and it is not maintained. I built it for myself and to learn, and I may fix what I run into. Issues and pull requests will probably go unanswered, so fork it and make it yours.

To work on it, start with [docs/GUIDE.md](docs/GUIDE.md#work-on-it).

## License

[MIT](LICENSE) for the code and the characters. Not covered:

- The music in the film is "Kidding Around" by Ahjay Stelino, under the [Mixkit license](https://mixkit.co/license/).
- The app contains parts of [Blood](https://github.com/anomalyco/blood) and of the works it builds on. Their licenses are inside it, in `Contents/Resources/Licenses`.
- The font is Hanken Grotesk, under the [Open Font License](apps/web/src/assets/OFL-hanken-grotesk.txt).

The songs and covers in the film are invented, and the app itself shows a note where the film shows a cover.
