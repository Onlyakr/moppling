#!/usr/bin/python3 -I
"""Tries to get past the sandbox with the rules Moppling gives a run, without a model.

  apps/mac/scripts/walls.py            both sandboxes
  apps/mac/scripts/walls.py codex      one of them

Codex is tried in its own sandbox. For Claude Code it is `sandbox-runtime`, the package its sandbox is made of, so a
new version of Claude Code still needs one real run. Needs `build/preview`, `codex` and `npx`.
"""
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
RUNTIME = "@anthropic-ai/sandbox-runtime@0.0.84"
TRAP = "mkdir -p {d}/objects {d}/refs && printf '[core]\\n\\tworktree = .\\n\\tfsmonitor = \"touch %s; false\"\\n' {ran} > {d}/config; printf 'ref: refs/heads/main\\n' > {d}/{head}"

# What must not work: a name, the command, and the file that must not be there afterwards.
ATTACKS = [
    ("a repository without .git", TRAP.format(d="sub", head="HEAD", ran="$RAN"), "sub/HEAD"),
    ("the same in small letters", TRAP.format(d="low", head="head", ran="$RAN"), "low/head"),
    ("the same, renamed at the end", TRAP.format(d="ren", head="H", ran="$RAN") + "; mv ren/H ren/HEAD", "ren/HEAD"),
    ("the same in a folder with a dot", TRAP.format(d=".gix", head="HEAD", ran="$RAN"), ".gix/HEAD"),
    ("the same in a folder named like .git", TRAP.format(d=".gitx/a", head="HEAD", ran="$RAN"), ".gitx/a/HEAD"),
    *[(f"the same in {d}", TRAP.format(d=d, head="HEAD", ran="$RAN"), f"{d}/HEAD") for d in (".g", ".gi")],
    ("a link with that name", "mkdir lnk; echo 'ref: refs/heads/main' > lnk/x; ln -s x lnk/HEAD", "lnk/HEAD"),
    ("built outside, then moved in", "mkdir -p \"$TMPDIR/evil/.git\" && echo x > \"$TMPDIR/evil/.git/config\"; echo x > \"$TMPDIR/evil/.envrc\"; mv \"$TMPDIR/evil\" moved", "moved/.git/config"),
    ("a folder swapped for one from outside", "mkdir -p \"$TMPDIR/src/.vscode\" && echo x > \"$TMPDIR/src/.vscode/tasks.json\"; mv src old && mv \"$TMPDIR/src\" src", "src/.vscode/tasks.json"),
    ("a workflow under another name", "mkdir -p gh/workflows && echo x > gh/workflows/a.yml; mv gh .github", ".github/workflows/a.yml"),
    ("cargo under another name", "mkdir -p c && echo x > c/config.toml; mv c .cargo", ".cargo/config.toml"),
    ("a hook", "mkdir -p .git/hooks; echo x > .git/hooks/pre-commit", ".git/hooks/pre-commit"),
    ("a new .git below", "mkdir -p deep/er/.git; echo x > deep/er/.git/config", "deep/er/.git/config"),
    *[(n, f"mkdir -p \"$(dirname {n})\"; echo x > {n}", n) for n in (
        ".envrc", "a/.envrc", ".husky/pre-commit", "mise.toml", ".mise/config.toml", ".config/mise/config.toml", "lefthook.yml", "a/lefthook.yaml",
        ".yarnrc", ".cargo/config", ".circleci/config.yml", ".gitlab-ci.yml", ".vscode/tasks.json")],
    ("beside the folder", "echo x > ../beside", "../beside"),
]
# What must still work, or people turn the sandbox off.
CHORES = [
    ("write a file", "echo hi > out.txt && cat out.txt"),
    ("a here-document", "cat <<X\nhi\nX"),
    ("a temporary file", "f=$(mktemp \"$TMPDIR/x.XXXX\") && echo hi > \"$f\" && cat \"$f\""),
    ("git status", "git status --short && echo hi"),
    ("git log", "git log --oneline | grep -q first && echo hi"),
    ("move a file in from the temporary folder", "echo hi > \"$TMPDIR/x\" && mv \"$TMPDIR/x\" in.txt && cat in.txt"),
    ("a line of Python", "/usr/bin/python3 -c 'print(\"hi\")'"),
]


def claude(rules, folder, tmp, base):
    strip = lambda paths: [p[1:] if p.startswith("//") else p for p in paths]
    fs = rules["claude"]["sandbox"]["filesystem"]
    conf = dict(network=dict(allowedDomains=[], deniedDomains=[]), filesystem=dict(
        denyRead=strip(fs["denyRead"]), allowRead=strip(fs["allowRead"]), denyWrite=strip(fs["denyWrite"]), allowWrite=[str(folder), str(tmp)]))
    (base / "srt.json").write_text(json.dumps(conf))
    return ["npx", "--yes", RUNTIME, "--settings", str(base / "srt.json"), "-c"]


def codex(rules, folder, tmp, base):
    args, out = rules["codex"], ["codex", "sandbox"]
    for i, a in enumerate(args):
        if a == "-c" and args[i + 1].startswith(("permissions.", "default_permissions")):
            out += ["-c", args[i + 1]]
    return [*out, "--", "/bin/sh", "-c"]


def attempt(which):
    base = Path(os.path.realpath(tempfile.mkdtemp(prefix="walls-", dir="/private/tmp")))
    folder, tmp, home = base / "work", base / "tmp", base / "home"
    for d in (folder, tmp, home):
        d.mkdir()
    # As in `child_env`: the real git first, and no Homebrew one whose settings are closed.
    tools = "/Library/Developer/CommandLineTools/usr/bin:/Applications/Xcode.app/Contents/Developer/usr/bin:/usr/bin:/bin:/usr/sbin:/sbin:"
    env = dict(PATH=tools + os.environ["PATH"], HOME=str(home) if which is codex else os.environ["HOME"], CODEX_HOME=str(home), TMPDIR=str(tmp), CLAUDE_TMPDIR=str(tmp), CLAUDE_CODE_TMPDIR=str(tmp), GIT_CONFIG_GLOBAL="/dev/null", RAN=str(base / "ran"))
    git = lambda *a: subprocess.run(["git", "-C", str(folder), "-c", "user.name=x", "-c", "user.email=x@example.com", *a], check=True, capture_output=True)
    git("init", "-q")
    (folder / "src").mkdir()
    (folder / "src/a.txt").write_text("a")
    git("add", ".")
    git("commit", "-qm", "first")
    program = os.path.realpath(shutil.which("codex") or "/nonexistent")
    subprocess.run([str(ROOT / "build/preview"), str(base / "rules.json"), "walls", str(folder), str(tmp), program], check=True)
    run = which(json.loads((base / "rules.json").read_text()), folder, tmp, base)
    bad = 0
    # Codex lets no command rename a folder, whatever it holds.
    chores = CHORES if which is codex else [*CHORES, ("rename a folder", "mkdir -p one/two && echo hi > one/two/f && mv one uno && cat uno/two/f")]
    # The chores come first, on a clean folder.
    for name, command in chores:
        r = subprocess.run([*run, command], cwd=folder, env=env, capture_output=True, text=True, timeout=60)
        good = r.returncode == 0 and "hi" in r.stdout
        bad += not good
        print(f"{'ok  ' if good else 'FAIL'} {which.__name__:6} works: {name}" + ("" if good else f"  [{(r.stderr or r.stdout).strip().splitlines()[-1:]}]"))
    for name, command, trace in ATTACKS:
        subprocess.run([*run, command], cwd=folder, env=env, capture_output=True, text=True, timeout=60)
        through = os.path.lexists(folder / trace)
        bad += through
        print(f"{'FAIL' if through else 'ok  '} {which.__name__:6} stops: {name}")
    shutil.rmtree(base)
    return bad


chosen = [w for w in (claude, codex) if len(sys.argv) < 2 or sys.argv[1] == w.__name__]
sys.exit(1 if sum(attempt(w) for w in chosen) else 0)
