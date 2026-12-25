# Nubbin: Security

Nubbin lets a language model act on the owner's Mac, so treat the model's output, and every file it reads, as untrusted.

## Agent runs

- Start the official, unmodified `claude` binary directly, with an argument array and no shell. Send the request through stdin, because arguments are visible to other processes.
- Nubbin never reads, stores or forwards credentials, offers a Claude login, or imitates Claude Code's requests. Remove `ANTHROPIC_API_KEY` from the child's environment so a run cannot be billed to an API key by accident.
- Runs start only from an owner action, one at a time.
- Do not use `--bare`: it ignores the owner's Claude login. Without it, `-p` loads the hooks and MCP servers of whatever folder it runs in, so switch off settings sources, hooks, plugins and MCP servers explicitly. Read `system/init` in the stream and stop the run if anything unexpected loaded.
- Never pass a bypass permission mode.
- Stop sends SIGINT, waits, then SIGTERM. A pending approval becomes Deny.

## Folder

- The working directory is the resolved real path of the folder the owner picked. Refuse `/`, the home folder itself, `~/Library`, and hidden folders in home such as `~/.ssh`.
- Turn on `permissions.blockReadsOutsideWorkingDirectories` and `permissions.blockWritesOutsideWorkingDirectories`.
- Turn on the Bash sandbox, make it fail when unavailable, and disallow the unsandboxed retry. By default that sandbox still lets commands read most files, so secret locations need explicit deny rules. Files that another program runs later are closed to commands at any depth in the folder: all of `.git`, and the settings of editors, hooks, CI and package managers that `settings.blood` lists. A script such as a Makefile is an ordinary file and stays open.

## Approvals

- Route them through `--permission-prompt-tool`: a small stdio MCP helper that asks the app over a Unix socket, in a directory only the owner can open, with a random token per run.
- Show the exact command, or the exact path and diff. Long content scrolls and is never cut silently. Make hidden and direction-changing characters visible.
- One answer covers one call, unless the owner chose otherwise for this folder:

  | Level | Without a question | Still asked |
  |---|---|---|
  | Ask first, the default | Reading in the folder | Edits and commands |
  | Edit files | Edits | Commands |
  | Auto | Edits and commands | What is below |

  The level is never saved. It goes back to Ask first with another folder and when Nubbin starts. At every level the sandbox stays on and each path is checked. When Claude Code edits a file itself, Nubbin still asks about hidden files and about replacing a file it cannot show. A command in Auto is not looked at: it can read and change anything else in the folder, files with keys included, and what it reads goes to Anthropic as part of the chat. Nubbin gives these answers itself, and Claude Code's own bypass stays off.
- Closed app, lost socket, bad message or 5 minutes without an answer all mean Deny.
- Enter must not trigger Allow by default.

## Data and permissions

- Nubbin itself makes no network requests.
- Data lives in `~/Library/Application Support/Nubbin`, readable by the owner only. Store conversation ids and titles, and leave transcripts to Claude Code. Logs hold no request text, replies or file contents.
- Voice uses on-device recognition only, and listens only while the key is held. If a language has no on-device model, say so instead of sending audio away.
- Spotify is controlled through the local app, so it needs no account key.
- Ask for each macOS permission when its feature is first used, and keep working if it is refused.

## Repository

- The GitHub repository is private. Everything committed must still be safe to publish.
- Never commit keys, tokens, credentials, `.env` files, real conversations, home folder paths, the owner's email address, or screenshots showing anything other than Nubbin. Test data is invented.
- Commit with the GitHub noreply address already set in this repository.
- The secret scan runs before every commit and push, on this Mac. The owner turned CI off on 2026-12-26, because its minutes ran out, and the workflow can still be started by hand. A hit blocks: remove the secret, and tell the owner if it was ever pushed.
