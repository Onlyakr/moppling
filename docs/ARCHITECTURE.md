# Nib: Architecture

Decisions that are expensive to reverse. File layout inside a module is the builder's choice.

## Shape

- **One state machine** decides what Nib is doing. The character's state, the island's content and the announcements are all derived from it.
- **Four services behind Blood `needs`**, so tests replace them: `Agent`, `Clock`, `Store`, `Mac` (hotkey, login item, sounds, speech, Spotify, file drop). Logic that decides things stays free of system calls.
- **Agent** has one real implementation, the `claude` CLI, and a fake `claude` program for tests. An API key version could replace it later.
- **Time** is stored as start and end instants. The countdown is calculated, so sleep and restarts cannot drift it.
- **Storage** is plain files written atomically, with a version number. No database: the data is a few short lists.
- **Drawing** uses `ui` on an `OverlayHud` window. The character's paths come from the character sheet. When nothing moves, no frames are drawn.

## Native code

Where Blood has no API, add the smallest possible Objective-C shim in one local package that declares `ffi`. Keep decisions in Blood. Shims are outside Blood's memory checks, so they get the closest review.

Read from Blood's source at `9eba5b0` (2026-12-25), not yet run:

| Need | Blood today |
|---|---|
| Notch size, floating overlay | Present |
| Global shortcut | Present: `Window.register_hotkey` |
| Thai input | Input method support is present on macOS, untested with Thai |
| VoiceOver | Present: `ui/mac/a11y_mac.m` |
| Headless rendering to PNG | Present |
| File drop | A `FileDrop` capability is listed. No macOS handler found |
| Playing sound | `audio` renders and writes WAV. No playback found, needs a shim |
| Microphone, speech, login item, Spotify | Not found, need shims |

## App bundle

Speech, notifications and the login item need a real `.app` with usage descriptions and a signature. Build one with a script in the repository, signed ad hoc for this Mac.
