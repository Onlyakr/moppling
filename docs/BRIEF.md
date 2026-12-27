# Moppling: Brief

Status: scope agreed on 2026-12-26.

## Goal

A Mac app the owner uses daily: Moppling sits in the notch, keeps focus time, and carries out requests through Claude Code or Codex. It is also a way to try Blood on something real.

## Scope

**Core**

1. **Island.** A small pill at the notch that expands on click and collapses again. On a display without a notch, the same pill sits at the top centre.
2. **Character.** Moppling with the eight states in [DESIGN.md](../DESIGN.md), six presets, and a maker that swaps parts.
3. **Focus timer.** Name a task, start, pause, finish. 25 minutes of focus and 5 of break. Sessions are saved locally.
4. **Agent chat.** Type a request in any language, watch the reply stream in, and continue an earlier conversation.
5. **Agent actions.** The agent reads and edits only inside a folder the owner picked. Every edit and every command waits for Allow or Deny, unless the owner chose to let edits, or both, through for that folder.
6. **Stop.** One visible button, and Escape, end the current run.
7. **Global shortcut** that opens Moppling from any app, and can be changed.
8. **Open at login**, off until the owner turns it on.

**Extras**

9. **Today.** Focus time per task for the day.
10. **File drop.** Drop a file on Moppling to attach it to a request.
11. **Sounds.** Short original effects, with a mute switch.
12. **Spotify.** Show the current track, play, pause, next and previous, through the installed Spotify app.
13. **Voice.** Hold a key, speak, and edit the text before it is sent.

## Constraints

- **Blood**, with the compiler version pinned. It is early pre-alpha: its ownership checker has known gaps, and its crypto and TLS are unaudited.
- **macOS on Apple silicon** only.
- Every rule in [SECURITY.md](SECURITY.md).
- Personal use. Recheck [Anthropic's terms](https://code.claude.com/docs/en/legal-and-compliance) before sharing the app with anyone.
- Greyscale interface, English text.

## Success criteria

The app is done when every row passes on a clean clone and the evidence is linked in [PLAN.md](PLAN.md). Targets stay as written: if one is missed, report the number.

| # | Done when | Checked by |
|---|---|---|
| 1 | The island shows at the notch, expands and collapses, and leaves focus with the front app until clicked | Driving the real app, with screenshots |
| 2 | All 8 states render for all 6 presets, and are told apart in a still frame | Headless renders, viewed |
| 3 | A 25 and 5 minute cycle passes, including pause and sleep, and sessions survive a restart | Tests with a simulated clock and file system |
| 4 | Thai typed into the field, and Thai in a reply, display correctly | Headless render of mark-heavy Thai text, plus one real run |
| 5 | A denied, timed-out or stopped action changes nothing on disk. An allowed one runs once | Tests against a fake `claude`, then one real run in a temporary folder |
| 6 | Reads and writes outside the picked folder fail, including through `..` and symlinks | Tests, then one real run |
| 7 | Every control works by keyboard and has a VoiceOver name, state changes are announced, text meets WCAG AA, and Reduce Motion is followed | Accessibility tree tests and contrast calculation |
| 8 | Collapsed and idle: under 1% CPU averaged over 60 s, and under 150 MB of memory. Expanding: 95% of frames under 16.7 ms | Measured on a release build, 3 runs each |
| 9 | `blood check`, `blood lint` and `blood test` pass | From a clean clone |
| 10 | No secret or personal data in any commit, and no open high or critical security finding | Secret scan of the full history, and a review by an agent that did not write the code |
