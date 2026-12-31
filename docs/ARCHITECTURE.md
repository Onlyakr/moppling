# Moppling: Architecture

Decisions that are expensive to reverse. File layout inside a module is the builder's choice.

## Shape

- **One state machine** decides what Moppling is doing. The character's state, the island's content and the announcements are all derived from it.
- **Four services behind Blood `needs`**, so tests replace them: `Agent`, `Clock`, `Store`, `Mac` (hotkey, login item, sounds, speech, Spotify, file drop). Logic that decides things stays free of system calls.
- **Agent** runs the `claude` CLI, or `codex app-server`. Claude Code gets one request and prints one answer, and asks through a helper. Codex talks back and forth on one pipe: `packages/core/codex.blood` knows its language and touches nothing. Each has a fake program for tests.
- **Time** is stored as start and end instants. The countdown is calculated, so sleep and restarts cannot drift it.
- **Storage** is plain files written atomically, with a version number. No database: the data is a few short lists.
- **Drawing** uses `ui` on an `OverlayHud` window. The character's paths come from the character sheet. When nothing moves, no frames are drawn.

## Native code

Where Blood has no API, add the smallest possible Objective-C shim in one local package that declares `ffi`. Keep decisions in Blood. Shims are outside Blood's memory checks, so they get the closest review.

What Blood 0.0.23 gave, and what needed a shim in `packages/macos`:

| Need | How it is met |
|---|---|
| Notch size, floating overlay, global shortcut | Blood |
| Placing the island in the notch row, and giving it the keyboard | Shim: Blood's overlay can do neither |
| Thai input | Blood for one line. For requests of many lines, a shim over `NSTextView` |
| Thai line breaks | Shim over CoreText. Blood does not wrap text |
| VoiceOver tree, headless rendering | Blood |
| Announcements, file drop, file and folder panel, smaller pictures, recording a shortcut, the clipboard, sound, speech, login item, Spotify and its covers | Shims |
| Where a path really is, private folders, processes that outlive a run | Shims |

## Folders

| Folder | Holds |
|---|---|
| `packages/core` | `nib`: decides everything and touches nothing |
| `packages/macos` | `nib.mac`: the shims |
| `apps/mac/app` | `nib.app`: draws, and does the system calls |
| `apps/mac/approve` | `nib.approve`: the program Claude Code asks for permission |
| `apps/mac/bundle`, `apps/mac/scripts` | What makes and measures the `.app` |
| `apps/web` | The website, in Astro. It shares pictures and recordings of the app, not code |
| `design` | The character sheet, for the app and the website |
| `scripts` | The one check command, for the whole repository |

A package goes in `packages` when it can be used without the app around it. Blood commands run from the root, where `workspace.blood` is.

## App bundle

Speech and the login item need a real `.app` with usage descriptions and a signature. Build one with a script in the repository, signed ad hoc for this Mac.
