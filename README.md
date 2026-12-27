# Nubbin

[![Nubbin drops out of the notch, times a task, asks before it saves a file, skips a song, and shows its six characters](docs/media/nubbin.webp)](docs/media/nubbin.mp4)

A small monster that lives in your Mac's notch. It times your focus, hands work to an AI agent, and asks before it changes anything.

**[Watch the film](docs/media/nubbin.mp4)** (52 seconds, with sound)

## Why

The notch takes the best spot on the screen and does nothing with it. Meanwhile, a focus timer hides in a tab, and a small job for an AI agent means opening a terminal and watching it.

Nubbin puts both in the notch, one click or one shortcut away, and gets out of the way when it is done.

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
| Agents | The official `claude` and `codex` programs, unchanged | Nubbin never sees a password or a key |
| Safety | A sandbox, one folder, and a question before each edit and command, unless you choose otherwise | What a model writes is treated as untrusted. [The rules](docs/SECURITY.md) |
| Website | [Astro](apps/web/README.md) | Films and pictures of the real app |

## How it turned out

Measured on an Apple M4. The evidence for each milestone is in [the plan](docs/PLAN.md).

| | Target | Result |
|---|---|---|
| Processor while idle | under 1% | [0.55 to 0.60%](docs/evidence/m6.md) |
| Memory | under 150 MB | [80 MB](docs/evidence/m6.md) |
| Work per frame while it opens | under 16.7 ms | [1.6 ms, though 2 to 3% of frames came late](docs/evidence/m6.md) |
| Critical or high findings in the last full security audit | 0 | [0](docs/evidence/m6.md), before Auto and Codex were added. Each of those had [its](docs/evidence/m11.md) [own](docs/evidence/m12.md) review, and what it found is fixed |

What was hard, and what it taught:

- **An allowed step can still go wrong.** Codex wrote an approved patch outside the folder, so Nubbin checks each path itself.
- **Reviews by an agent that did not write the code paid off.** One found that a wrapped line looked the same as a new command in a question. Lines are numbered now.
- **A new language costs time in unexpected places.** Text input, focus and the notch row all needed native code.

## Install

There is no download. Build it on a Mac with Apple silicon and macOS 15 or newer. It has only been run on macOS 27.

You need Xcode's command line tools and Blood 0.0.23: read [its installer](https://github.com/anomalyco/blood/blob/v0.0.23/tools/install/install.sh), then run `sh install.sh --version 0.0.23`.

```sh
apps/mac/scripts/bundle.sh
cp -R build/Nubbin.app /Applications/
open /Applications/Nubbin.app
```

For the agent, install [Claude Code](https://code.claude.com/docs/en/setup) and sign in to it, or install [Codex](https://developers.openai.com/codex/cli). Nubbin uses your own Claude or ChatGPT plan and refuses API keys, so nothing is billed by surprise. Codex asks you to sign in once more, because Nubbin keeps it apart from your own setup. The timer works without either.

To remove it, quit Nubbin, then delete the app and `~/Library/Application Support/Nubbin`.

## Use

Click the notch, or press Control Option N. Escape closes it. [The guide](docs/GUIDE.md) has the rest.

## Status

It does what I need, and it is not maintained. I built it for myself and to learn, and I may fix what I run into. Issues and pull requests will probably go unanswered, so fork it and make it yours.

To work on it, start with [docs/GUIDE.md](docs/GUIDE.md#work-on-it).

## License

[MIT](LICENSE) for the code and the characters. Not covered:

- The music in the film is "Kidding Around" by Ahjay Stelino, under the [Mixkit license](https://mixkit.co/license/).
- The font is Hanken Grotesk, under the [Open Font License](apps/web/src/assets/OFL-hanken-grotesk.txt).

The songs and covers in the film are invented, and the app itself shows a note where the film shows a cover.
