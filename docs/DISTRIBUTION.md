# Giving Nubbin to others, and working with other agents

Codex was added on 2026-12-26, for the owner's own use. Before Nubbin is given to others, ask OpenAI whether a person may use their own ChatGPT sign-in with it, because its terms do not say.

Research from 2026-12-26. Nothing here is built. The owner decided the same day not to pay for the Apple Developer Program, and to support other agents only where their terms allow it. This is a reading of public documents, not legal advice.

## Giving Nubbin to others

| What | Why | State |
|---|---|---|
| Let people use an API key with Claude Code | Anthropic says a product that runs Claude Code may not remove, disable or restrict any way of signing in. Nubbin removes `ANTHROPIC_API_KEY` and stops a run that uses a key. That protects the owner from a bill, so it should become a setting that is off until someone turns it on | To do, and SECURITY.md must change with it |
| Accept Anthropic's Commercial Terms | They are required to run Claude Code in a product | Owner |
| Explain how to open it | Signing for other Macs needs the paid Apple Developer Program, so Nubbin stays signed ad hoc. macOS blocks the first opening of a download, and people must find **Open Anyway** in System Settings, or build Nubbin themselves | On the site |
| Say it is independent | "Runs Claude Code" in plain text is fine. The name or logo may not be part of Nubbin's, or suggest a partnership | The names stand only where people need them: what to install, and where requests go |
| Say what happens to data | Nubbin stores titles, times and settings on the Mac. Requests go to Anthropic through the person's own Claude Code | A short privacy page |
| Updates, and a minimum macOS | There is no updater, and Nubbin was only run on macOS 27 | To do |

What already fits: Nubbin starts the official program unchanged, never sees a password, offers no Claude login, and each person pays for their own use.

Sources: [Claude Code, legal and compliance](https://code.claude.com/docs/en/legal-and-compliance), [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview), [Apple, opening apps safely](https://support.apple.com/en-us/102445).

## Other agents

`Agent` is already a service with one real implementation, so a second one fits. The hard part is the promise that Nubbin asks first. Each candidate was judged on whether Nubbin can enforce that.

| Way in | Reaches | Can Nubbin enforce "ask first"? | Notes |
|---|---|---|---|
| **Codex app-server** | Codex, with a ChatGPT plan or a key | Largely. It has its own macOS sandbox, and asks the client about commands and file changes | OpenAI lets local and open source apps that already use its sign-in go on, and recommends Sign in with ChatGPT for the rest. It has never been allowed in commercial apps. A Codex that the person signed in to themselves, as Nubbin does with Claude Code, is not mentioned, so ask before giving it out |
| **Agent Client Protocol** | Gemini CLI, Copilot CLI, Cursor, OpenCode and dozens more, through one adapter | Not by itself. The protocol says an agent *may* ask, so a careless one can act first | Good for chat without a folder. With a folder, Nubbin would need a sandbox of its own |
| **Ollama** | Models on the Mac | Yes, by giving them no tools | Free and private. Chat only, and weaker answers |

Recommended order:

1. Codex through its app-server, chat and folder. Before it ships, repeat the outside-the-folder and denied-command tests of milestone 4 against it.
2. Agent Client Protocol, chat without a folder.
3. Folders for those agents only after Nubbin has its own sandbox, tested the same way.

Sources: [Codex app-server](https://developers.openai.com/codex/app-server), [ACP tool calls](https://agentclientprotocol.com/protocol/tool-calls), [ACP agents](https://agentclientprotocol.com/get-started/agents), [Gemini CLI ACP mode](https://geminicli.com/docs/cli/acp-mode).
