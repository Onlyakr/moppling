#!/bin/bash
# The one command that hooks, CI and people run.
#   scripts/check.sh           everything
#   scripts/check.sh secrets   only the secret scan (CI, on Linux)
#   scripts/check.sh message F the secret scan of one commit message (commit-msg hook)
set -euo pipefail
cd "$(dirname "$0")/.."

leaks() { gitleaks "$@" --no-banner --redact --verbose --log-level error --config .gitleaks.toml; }

# Commits carry the author's address, so only GitHub's noreply addresses may write one.
identity() {
	local who
	for who in GIT_AUTHOR_IDENT GIT_COMMITTER_IDENT; do
		if ! git var "$who" | grep -q '@users\.noreply\.github\.com>'; then
			echo "secrets: set user.email to your GitHub noreply address in this repository" >&2
			return 1
		fi
	done
}

secrets() {
	local out status=0
	out=$(mktemp -d)
	# History as plain text: identities, messages and every text diff, whatever the file type.
	git log HEAD --branches --tags --remotes -p --no-ext-diff --no-textconv \
		--format='commit %H%n%an <%ae>%n%cn <%ce>%n%B' >"$out/history"
	leaks stdin <"$out/history" || status=1
	# The same history by path, for the rules that look at file names.
	leaks git --log-opts="HEAD --branches --tags --remotes" . || status=1
	# What is staged, and what is on disk.
	git checkout-index -a --prefix="$out/files/staged/"
	git ls-files -z --cached --others --exclude-standard >"$out/list"
	while IFS= read -r -d '' f; do
		[ -f "$f" ] || continue
		mkdir -p "$out/files/disk/$(dirname "$f")"
		cp "$f" "$out/files/disk/$f"
	done <"$out/list"
	leaks dir "$out/files" || status=1
	# gitleaks skips some file types by name, so scan again as numbered text files. No name can collide.
	mkdir "$out/text"
	local n=0
	find "$out/files" -type f -print0 >"$out/copies"
	while IFS= read -r -d '' f; do
		n=$((n + 1))
		cp "$f" "$out/text/$n-$(basename "$f").txt"
	done <"$out/copies"
	leaks dir "$out/text" || status=1
	rm -rf "$out"
	return "$status"
}

if [ "${1:-all}" = message ]; then
	leaks stdin <"$2"
	exit
fi

if [ "${1:-all}" = secrets ]; then
	secrets
	echo "ok: secrets"
	exit 0
fi

PATH="$HOME/.blood/bin:$PATH"
identity
secrets &
scan=$!
web() {
	local log=build/web.log
	mkdir -p build
	if pnpm --dir apps/web install --frozen-lockfile >"$log" 2>&1 && pnpm --dir apps/web build >>"$log" 2>&1 && pnpm --dir apps/web test >>"$log" 2>&1; then echo "ok: website"; else cat "$log" >&2; return 1; fi
}
failed=0
if [ -f workspace.blood ]; then
	blood check || failed=1
	# The approval tests start the real helper.
	[ "$failed" = 1 ] || blood build nib.approve.main -o build/nib-approve || failed=1
	[ "$failed" = 1 ] || { blood lint && blood test; } || failed=1
fi
# After the tests, because some of them measure time.
web || failed=1
wait "$scan" || failed=1
[ "$failed" = 0 ] && echo "ok: all checks"
exit "$failed"
