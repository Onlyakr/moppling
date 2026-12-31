# Moppling

A small monster that lives in your Mac's notch. It times your focus, hands small jobs to Claude Code or Codex, and by default asks before it changes anything.

[![Moppling drops out of the notch, times a task, asks before it saves a file, skips a song, and shows its six characters](docs/media/moppling.webp)](docs/media/moppling.mp4)

**[Watch the film](docs/media/moppling.mp4)** (52 seconds, with sound)

## What it does

- **Focus timer.** 25 minutes of focus, 5 of break. The notch shows the time left, and the day adds up.
- **An AI agent in the notch.** Type a request in any language, or speak it in one your Mac understands offline. Add files, or pick one folder for it to work in.
- **You decide.** You see the exact command or the exact lines, then press Allow or Deny. No answer means no.
- **Spotify.** See the song, pause it or skip it.
- **Six characters.** Pick one, or mix your own.

## Install

You need a Mac with Apple silicon and macOS 15 or newer. So far it has only been run on macOS 27. A notch is not required.

There is no download yet, so [build it from source](#build-from-source). Then:

1. Open `Moppling.dmg` and drag Moppling into Applications.
2. Open it. On a Mac that did not build it, macOS blocks it the first time, because the app is not signed through Apple's paid program. Go to **System Settings > Privacy & Security** and click **Open Anyway**.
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

- Moppling has no account, server or tracking, and makes no network requests itself. Your agent does, when you send a request.
- Commands run in a sandbox. They have no network, and can change only the folder you picked and temporary files.
- By default, every edit and command waits for you, except commands from Codex that only read. **Edit files** and **Auto** ask less often. They reset when you change the folder or restart.
- In **Auto**, the agent can change or delete anything ordinary in that folder without asking. Keep a backup or use git.
- With Claude, a command you allow can read files in that folder that hold keys, and what it reads can go to Anthropic.

[SECURITY.md](SECURITY.md) says how to report a problem. [The security rules](docs/SECURITY.md) have the details.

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

[CONTRIBUTING.md](CONTRIBUTING.md) explains the setup and the checks.

## Status

It does what I need, and it is not maintained. I built it for myself and to learn, and I may fix what I run into. Issues and pull requests will probably go unanswered, so fork it and make it yours.

## License

[MIT](LICENSE) for the code and the characters. Not covered:

- The music in the film is "Kidding Around" by Ahjay Stelino, under the [Mixkit license](https://mixkit.co/license/).
- The app contains parts of [Blood](https://github.com/anomalyco/blood) and of the works it builds on. Their licenses are inside it, in `Contents/Resources/Licenses`.
- The font is Hanken Grotesk, under the [Open Font License](apps/web/src/assets/OFL-hanken-grotesk.txt).

The songs and covers in the film are invented, and the app itself shows a note where the film shows a cover.
