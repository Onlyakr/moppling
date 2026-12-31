# Moppling: Security

Moppling lets a language model act on the owner's Mac, so treat the model's output, and every file it reads, as untrusted.

## Agent runs

- Start the official, unmodified `claude` or `codex` binary directly, with an argument array and no shell. Send the request through stdin, because arguments are visible to other processes.
- Moppling never reads, stores or forwards credentials, offers a Claude login, or imitates Claude Code's requests. A run that uses an API key is stopped, because a key is billed apart from a plan. The owner can allow keys in Settings, and only then does `ANTHROPIC_API_KEY` reach Claude Code.
- Runs start only from an owner action, one at a time.
- Do not use `--bare`: it ignores the owner's Claude login. Without it, `-p` loads the hooks and MCP servers of whatever folder it runs in, so switch off settings sources, hooks, plugins and MCP servers explicitly. Read `system/init` in the stream and stop the run if anything unexpected loaded.
- Never pass a bypass permission mode.
- Stop sends SIGINT, waits, then SIGTERM. A pending approval becomes Deny.

## Codex

- It runs as `codex app-server`, with a home of its own in Moppling's data folder. The owner's `~/.codex` is never used: a rule there can let a command through without a question and without a sandbox.
- The folder is marked as not trusted, or its `.codex/config.toml` could start any program outside the sandbox. Moppling reads back which settings take part before the conversation starts, and stops when the folder's own are among them. Skills in the folder still load, and are only used when the owner names one.
- The owner signs in once more, on the page that `codex login` opens. Codex keeps that sign-in in its home, and Moppling only looks whether the file is there. Only a ChatGPT plan is taken until the owner allows API keys. A key goes to Codex in Terminal, and never through Moppling.
- The approval policy is `untrusted`, so Codex asks about every command and every patch. Moppling checks each path itself, because Codex writes an allowed patch outside the folder too. It refuses a new file that would replace one, because Codex does not say that something is lost.
- A command that can do nothing but read passes without a question, because Codex reads by command. `only_reads` says which, and takes nothing it does not know.
- A request to run without the sandbox, to reach the network or to get another folder is refused and never shown.
- A permission profile holds the walls. Commands read and write only in the folder. They cannot read files that hold keys, not even in Auto, and cannot write what another program runs later.
- Before the request is sent, the setup report must show this folder, this policy, this profile, no network, no MCP server and no instructions from a file. Anything else stops the run.
- Without a folder Codex gets no shell, and every question is answered with no.

## Folder

- The working directory is the resolved real path of the folder the owner picked. Refuse `/`, the home folder itself, `~/Library`, and hidden folders in home such as `~/.ssh`.
- Turn on `permissions.blockReadsOutsideWorkingDirectories` and `permissions.blockWritesOutsideWorkingDirectories`.
- Turn on the Bash sandbox, make it fail when unavailable, and disallow the unsandboxed retry. By default that sandbox still lets commands read most files, so secret locations need explicit deny rules. Files that another program runs later are closed to commands at any depth, in the folder and in every temporary folder a command can write to, because what is built there can be moved in: all of `.git`, any file named `HEAD`, which turns a folder into a repository, and the settings of editors, hooks, CI and package managers. The names are in `closed.blood`, and the same list decides which edits wait for the owner. `apps/mac/scripts/walls.py` tries to get past it. A script such as a Makefile is an ordinary file and stays open.

## Approvals

- Route them through `--permission-prompt-tool`: a small stdio MCP helper that asks the app over a Unix socket, in a directory only the owner can open, with a random token per run.
- Show the exact command, or the exact path and diff. Long content scrolls and is never cut silently. Make hidden and direction-changing characters visible.
- One answer covers one call, unless the owner chose otherwise for this folder:

  | Level | Without a question | Still asked |
  |---|---|---|
  | Ask first, the default | Reading in the folder | Edits and commands |
  | Edit files | Edits | Commands |
  | Auto | Edits and commands | What is below |

  The level is never saved. It goes back to Ask first with another folder and when Moppling starts. At every level the sandbox stays on and each path is checked. When Claude Code edits a file itself, Moppling still asks about hidden files and about replacing a file it cannot show. A command in Auto is not looked at: it can read and change anything else in the folder, files with keys included, and what it reads goes to Anthropic as part of the chat. Moppling gives these answers itself, and Claude Code's own bypass stays off.
- Before a file is written, Moppling ends what earlier commands left running. One of them could put a link in the file's place between the check and the write. A command can hide whose child it is, but not its sandbox, so Moppling looks for that too. When it cannot be sure that nothing is left, an Allow becomes a no.
- A downloaded Moppling that was never moved runs from a copy macOS made elsewhere, and works in no folder until it is moved.
- Closed app, lost socket, bad message or 5 minutes without an answer all mean Deny.
- Enter must not trigger Allow by default.

## Data and permissions

- Moppling itself makes one kind of network request: for the cover of the song in Spotify, while the island is open and macOS lets Moppling control Spotify. The local Spotify app gives the address. Only `https://i.scdn.co` is let through, without redirects, cookies or a cache. The answer must be a JPEG of limited size, and is never written to disk.
- Data lives in `~/Library/Application Support/Moppling`, readable by the owner only. Store conversation ids and titles, and leave transcripts to Claude Code. Logs hold no request text, replies or file contents.
- Voice uses on-device recognition only, and listens only while the key is held. If a language has no on-device model, say so instead of sending audio away.
- Spotify is controlled through the local app, so it needs no account key.
- Ask for each macOS permission when its feature is first used, and keep working if it is refused.

## Repository

- Everything committed must be safe to publish.
- Never commit keys, tokens, credentials, `.env` files, real conversations, home folder paths, the owner's email address, or screenshots showing anything other than Moppling. Test data is invented.
- Commit with the GitHub noreply address already set in this repository.
- The secret scan runs before every commit and push, on this Mac. The owner turned CI off on 2026-12-26, because its minutes ran out, and the workflow can still be started by hand. A hit blocks: remove the secret, and tell the owner if it was ever pushed.
