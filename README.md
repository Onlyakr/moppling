# Moppling

A small monster that lives in your Mac's notch. It times your focus, hands small jobs to Claude Code or Codex, and by default asks before it changes anything.

[![Moppling drops out of the notch, times a task, asks before it saves a file, skips a song, and shows its six characters](docs/media/moppling.webp)](docs/media/moppling.mp4)

**[Watch the film](docs/media/moppling.mp4)** (52 seconds, with sound)

## Why

The notch takes the best spot on the screen and does nothing with it. Meanwhile, a focus timer hides in a tab, and a small job for an AI agent means opening a terminal and watching it.

Moppling puts both in the notch, one click or one shortcut away, and gets out of the way when it is done.

## What it does

- **Focus timer.** 25 minutes of focus, 5 of break. The notch shows the time left, and the day adds up.
- **An AI agent in the notch.** Type a request in any language, or speak it in one your Mac understands offline. Add files, or pick one folder for it to work in.
- **You decide.** You see the exact command or the exact lines, then press Allow or Deny. No answer means no.
- **Spotify.** See the song and its cover, pause it or skip it.
- **Six characters.** Pick one, or mix your own.

## How it is built

| Part | Choice | Why |
|---|---|---|
| App | [Blood](https://github.com/anomalyco/blood), a young language | To find out if it can carry a real Mac app. Where it could not, a small Objective-C shim fills in |
| Agents | The official `claude` and `codex` programs, unchanged | Moppling never asks for a password or a key, and stores neither |
| Safety | A sandbox, one folder, and a question before each edit and command, unless you choose otherwise | What a model writes is treated as untrusted. [The rules](docs/SECURITY.md) |
| Website | [Astro](apps/web/README.md) | Films and pictures of the real app |

## How it turned out

Measured on an Apple M4 with a 60 Hz display.

| | Target | Result |
|---|---|---|
| Processor while idle | under 1% | 0.6 to 0.8% |
| Memory | under 150 MB | 80 to 87 MB |
| Work per frame while it opens | under 16.7 ms | 1.6 ms, though 2 to 3% of frames came late |
| Critical or high security findings left open | 0 | 0 known. The last review found two, and both are fixed |

What was hard, and what it taught:

- **An allowed step can still go wrong.** Codex wrote an approved patch outside the folder, so Moppling checks each path itself.
- **Reviews by an agent that did not write the code paid off.** One found that a wrapped line looked the same as a new command in a question. Lines are numbered now.
- **A new language costs time in unexpected places.** Text input, focus and the notch row all needed native code.

## Install

You need a Mac with Apple silicon and macOS 15 or newer. A notch is not required.

Get `Moppling.dmg` from [moppling.akrawin.com](https://moppling.akrawin.com/download), or [build it from source](#build-from-source). Then:

1. Open `Moppling.dmg` and drag Moppling into Applications.
2. Open it. If you downloaded it, macOS blocks it the first time, because the app is not signed through Apple's paid program. Go to **System Settings > Privacy & Security** and click **Open Anyway**.
3. Click the notch, or press Control Option N. Escape closes it.

To quit, open **Settings** and press **Quit Moppling**. To remove it, delete the app and `~/Library/Application Support/Moppling`.

## Connect an agent

The timer works without one. For requests, set up either of these:

| Agent | Set up |
|---|---|
| Claude | Install [Claude Code](https://code.claude.com/docs/en/setup), run `claude` once in Terminal and sign in |
| Codex | Install [Codex](https://developers.openai.com/codex/cli), then choose it in Moppling's **Settings**. Your first request opens the ChatGPT sign-in |

You use your own account, and your plan's limits apply.

<details>
<summary>Use an API key instead</summary>

Keys are off, because they are billed apart from a plan. Turn on **Allow API keys** in Settings, then give the key to the agent itself. Moppling never asks for it.

- **Claude.** Sign in to Claude Code with a Claude Console account.
- **Codex.** Run this in Terminal, paste the key, and press Return and Control D:

  ```sh
  CODEX_HOME="$HOME/Library/Application Support/Moppling/codex" codex login --with-api-key
  ```

</details>

## Privacy and safety

- Moppling has no account, server or tracking, and gets only album covers from the network itself, from Spotify. Your agent sends what you ask it.
- Commands run in a sandbox. They have no network, and can change only the folder you picked and temporary files.
- By default, every edit and command waits for you, except commands from Codex that only read. **Edit files** and **Auto** ask less often. They reset when you change the folder or restart.
- In **Auto**, the agent can change or delete anything ordinary in that folder without asking. Keep a backup or use git.
- With Claude, a command you allow can read files in that folder that hold keys, and what it reads can go to Anthropic.

[The security rules](docs/SECURITY.md) have the details.

## Build from source

You need Xcode's command line tools, [uv](https://docs.astral.sh/uv/) and [Blood](https://github.com/anomalyco/blood) 0.0.23. For Blood, read [its installer](https://github.com/anomalyco/blood/blob/v0.0.23/tools/install/install.sh), then run `sh install.sh --version 0.0.23`.

```sh
apps/mac/scripts/dmg.sh   # makes build/Moppling.dmg
```

| Folder | Holds |
|---|---|
| `apps/mac` | The app |
| `apps/web` | The website |
| `packages/core` | The logic, with no system calls |
| `packages/macos` | The Objective-C that Blood needs help with |

[The guide](docs/GUIDE.md) has the rest: every control, and the checks.

## Status

It is a personal project, and it is finished. I built it for myself and to learn, and I do not maintain it. Issues and pull requests will go unanswered, but you are welcome to fork it and make it yours.

## License

[MIT](LICENSE) for the code and the characters. Not covered:

- The music in the film is "Kidding Around" by Ahjay Stelino, under the [Mixkit license](https://mixkit.co/license/).
- The app contains parts of [Blood](https://github.com/anomalyco/blood) and of the works it builds on. Their licenses are inside it, in `Contents/Resources/Licenses`.
- The website shows "Discipline" from *The Slip* by Nine Inch Nails, with its cover, under [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/3.0/us/).
- The font is Hanken Grotesk, under the [Open Font License](apps/web/src/assets/OFL-hanken-grotesk.txt).

The songs and covers in the film are invented.
