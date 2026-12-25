#!/bin/bash
# The one command that hooks, CI and people run.
#   scripts/check.sh           everything
#   scripts/check.sh secrets   only the secret scan (CI, on Linux)
set -eu
cd "$(dirname "$0")/.."

secrets() {
	gitleaks git --no-banner --redact --log-level warn --log-opts="--all" .
	gitleaks git --no-banner --redact --log-level warn --staged .
	# Files on disk that git tracks or would add.
	list=$(mktemp -d)
	git ls-files -z --cached --others --exclude-standard | while IFS= read -r -d '' f; do
		[ -f "$f" ] || continue
		mkdir -p "$list/$(dirname "$f")"
		cp "$f" "$list/$f"
	done
	status=0
	gitleaks dir --no-banner --redact --log-level warn --config .gitleaks.toml "$list" || status=$?
	rm -rf "$list"
	return "$status"
}

if [ "${1:-all}" = secrets ]; then
	secrets
	echo "ok: secrets"
	exit 0
fi

PATH="$HOME/.blood/bin:$PATH"
secrets &
scan=$!
failed=0
if [ -f workspace.blood ]; then
	blood check || failed=1
	[ "$failed" = 1 ] || { blood lint && blood test; } || failed=1
fi
wait "$scan" || failed=1
[ "$failed" = 0 ] && echo "ok: all checks"
exit "$failed"
