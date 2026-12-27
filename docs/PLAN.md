# Moppling: Plan

Each milestone ends with its pull request merged and its evidence linked here.

- [x] **0. Prove the risky parts.** [Evidence](evidence/m0.md). Install the pinned Blood. Set up the check command and secret scan. Then, with throwaway code: a window over the notch, Thai in a text field, one streamed `claude` run, and one Allow and one Deny from outside the terminal.
- [x] **1. Island and character.** [Evidence](evidence/m1.md). Criteria 1, 2.
- [x] **2. Timer and Today.** [Evidence](evidence/m2.md). Criterion 3.
- [x] **3. Chat, history, stop, global shortcut.** [Evidence](evidence/m3.md). Criterion 4.
- [x] **4. Actions and approvals.** [Evidence](evidence/m4.md). Criteria 5, 6. Before merge, an agent that did not write the code reviews the change with the `security-audit` skill and against SECURITY.md.
- [x] **5. Extras.** [Evidence](evidence/m5.md). Open at login, file drop, sounds, Spotify, voice. Each is its own pull request, so one that fails does not hold back the rest.
- [x] **6. Hardening.** [Evidence](evidence/m6.md). Criteria 7 to 10 on the finished app, the `.app` bundle, and one full `security-audit` run at effort `medium`. Confirm each finding, fix it, and add a test for it.
- [x] **7. Polish.** [Evidence](evidence/m7.md). Asked for by the owner after milestone 6: icons, grouping, space and motion.
- [x] **8. After the owner's first look.** [Evidence](evidence/m8.md). The maker in steps, files and pictures, a recorded shortcut.
- [x] **9. A chat that is easy to follow.** [Evidence](evidence/m9.md). Who said what, many-line requests, and a turn that flows into the next.
- [x] **10. A website.** [Evidence](evidence/m10.md). One repository for the app and the site, then a page that shows recordings of the real app, with a privacy page beside it. Publishing it waits for the owner.
- [x] **11. Levels of trust.** [Evidence](evidence/m11.md). Ask first, Edit files and Auto, asked for by the owner.
- [ ] **12. A new name, and Codex as a second agent.** [Evidence](evidence/m12.md). What it needs is in [DISTRIBUTION.md](DISTRIBUTION.md).
- [ ] **13. Ready for others.** [Evidence](evidence/m13.md). A review of the whole app for people who download it, and what it found.

## Security audit skill

[cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) at `ff8913ca900023b4b50b7d0db54fb9c321d7d29f`, copied from `skills/security-audit` to `~/.claude/skills/security-audit`. It runs on the owner's Claude plan. Keep its reports outside this repository, because they describe weaknesses. Its findings come from reading code, so they do not replace the tests.

## Working without the owner

Decide anything these documents leave open, and note the choice under "Decisions" below.

Stop and report only when:

- Milestone 0 shows that the window over the notch, or approvals, cannot work in Blood.
- The next step would publish anything, weaken a rule in SECURITY.md, or change something outside this repository, `~/.blood`, `~/Library/Application Support/Moppling` and temporary folders.

Spend no money: no paid services, API keys or paid scans. Use free tools and the owner's existing Claude plan.

If an extra cannot be done safely, leave it out, write down why, and continue.

## For the owner at the end

Only a person can check these. Open `build/Moppling.app` from Finder first, so that macOS asks on behalf of Moppling.

1. **Files and folder.** In Chat, press **Files or folder**. The macOS panel should open above the island. A picture, a PDF or a text file should appear above the field, and a folder's name under it.
2. **File drop.** Drag a text file from Finder onto the notch. Chat should open with the file's name under the field.
3. **Sounds.** Turn **Sounds** off and on in Settings. You should hear a short chime. Listen to the failure sound too: ask something with Wi-Fi off.
4. **Spotify.** With Spotify open, press **Play music** in Focus. macOS asks once to let Moppling control Spotify. Try **Next** and **Previous**. Then try it after you refuse, in System Settings, Privacy, Automation.
5. **Voice.** Choose **English** in Settings. In Chat, hold **Hold to talk**, or F5 in the field, and speak. macOS asks for speech recognition and the microphone the first time. The orange microphone dot must go out as soon as you let go. With **Thai** chosen, Moppling should say that this Mac cannot understand Thai by itself.
6. **Open at login.** Turn it on in Settings, log out and log in.
7. **VoiceOver.** Press Command F5, open Moppling with Control Option N, and move with Control Option and the arrow keys. Each control should say its name, and starting or finishing a focus should be spoken.
8. **A second display.** Unplug and plug one in. The island should stay at the top centre of the display with the notch.

## Decisions

- **Blood is pinned to 0.0.23**, the newest release on 2026-12-26.
- **One Objective-C shim** lets the island take the keyboard while open, and places it in the notch row. Blood 0.0.23 can do neither. [Evidence](evidence/m0.md).
- **Approved commands are sandboxed more tightly than SECURITY.md asks.** An approved `cat ../file` could read outside the folder, so reads of `/Users`, `/Volumes`, `/opt` and temporary folders are denied except for the picked folder, and commands have no network.
- **The child's environment is a short allow list** (`HOME`, `USER`, `LOGNAME`, `PATH`, `TMPDIR`, `LANG`), so no `ANTHROPIC_*` variable can reach it.
- **The secret scan also blocks home folder paths and email addresses.** In a new clone, run `git config core.hooksPath .githooks` and set `user.email` to the GitHub noreply address.
- **Merge on this Mac, not on GitHub.** GitHub writes merge commits with the account's own email address. Run `git merge --no-ff <branch>` on `main` and push it, which also closes the pull request. The scan rejects any other address.
- **Native callbacks share one pipe.** The shim writes a byte, the event loop wakes and reads what changed. Nothing polls faster than once a second while Moppling is still.
- **Sleeping holds still while collapsed**, so a sleeping Moppling draws no frames. It wakes when the island opens.
- **The island closes when another app takes the keyboard**, on Escape, and on a click in the notch row. A run or an approval in progress keeps it open.
- **The timer and the sessions share one file**, so a crash saves both or neither.
- **Setting the Mac's clock moves the timer with it.** Moppling compares the wall clock with one that nobody can set.
- **Time asleep counts.** A focus that ends while the Mac sleeps ends when it was due. The break starts then, too.
- **Each unbroken stretch of focus is saved**, so a pause splits one session into two and Today stays exact.
- **`NIB_DATA` names another data folder**, for tests and for driving the app without touching the owner's data.
- **Chat works without a folder**, with no tools. Picking a folder turns the tools on.
- **An earlier chat opens without its messages.** SECURITY.md leaves transcripts to Claude Code, so Moppling keeps only ids and titles. Claude still knows what was said.
- **The owner records the shortcut.** Moppling names keys by position, so they work the same in a Thai layout. It refuses one that every app needs, such as Command C or Option Left, and keeps the old one when macOS refuses the new one. While it records, Moppling sees only keys that macOS sends to Moppling anyway.
- **Moppling answers for the owner at a higher level of trust,** instead of telling Claude Code to skip its questions. So every call still passes Moppling's own checks.
- **Three layers guard the folder:** Claude Code's own rules, the macOS sandbox for commands, and Moppling's own check of each path before it asks.
- **Moppling refuses what it cannot show in full**, such as an option it does not know, a background command, or a call over 500 KB. It also refuses a path that goes through a link, because the name on the screen would not be the place that changes.
- **Moppling does not work in a folder that holds Moppling or Claude Code**, because an allowed command could replace the program that asks.
- **Letters written from right to left are shown as codes in questions**, because they reorder a command on the screen.
- **Strays are found by the app macOS holds responsible for them.** That works when Moppling is opened as an app, not from a terminal.
- **A question opens the island without taking the keyboard**, and an Allow in its first 0.6 seconds is ignored.
- **`apps/mac/scripts/bundle.sh` builds `build/Moppling.app`**, signed ad hoc with the hardened runtime, so no other program can load code into Moppling.
- **macOS keeps the login setting.** Moppling reads it each time Settings is open, because the owner can change it in System Settings.
- **A dropped or picked file goes along as a copy.** Text up to 200 KB, PDFs up to 10 MB, and pictures, which Moppling makes smaller and strips of place and camera. Claude Code gets no access to where it came from. Any other file must be in the folder.
- **Requests go to Claude Code as one line of JSON on stdin**, because plain text cannot carry a picture.
- **The field for requests is macOS's `NSTextView`,** laid over the place Blood leaves for it. Blood's own field holds one line, and its editor needs calls the app runner does not offer. The field reports what happened and Blood decides. Pictures of the app are drawn without it.
- **A request sent during a run waits with its files, and goes out only after a reply.** After a stop, a failure or a change of conversation it returns to the field, so nothing starts that the owner did not just ask for.
- **Replies show the Markdown Claude uses most:** headings, lists, bold and code. Anything else stays as written, so nothing is lost.
- **The maker asks one thing at a time:** a character first, then shape, eyes, colour and extra. All at once was too much to choose from.
- **An Allow counts only while the file is what it was** when the owner saw the question. Moppling checks again just before it answers.
- **Sounds are made from notes in `packages/core/sound.blood`**, so there are no files to license. They are on until muted in Settings.
- **Spotify tells every app what it plays**, so showing the track needs no permission. macOS asks only when a button is first pressed.
- **Text that comes from a file travels as JSON**, so it cannot pass for the owner's words.
- **Voice starts with a held button or a held F5**, and the words wait in the field to be edited. Losing the keyboard, or a minute, closes the microphone.
- **Files that usually hold keys are off limits to the file tools** even inside the folder. An approved command can still read them.
