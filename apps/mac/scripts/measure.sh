#!/bin/bash
# Measures criterion 8 on build/Moppling.app: three idle runs, then three runs of 12 expansions.
#   apps/mac/scripts/measure.sh          everything
#   apps/mac/scripts/measure.sh frames   only the expansions
# The terminal needs the Accessibility permission, to press Moppling's buttons.
set -euo pipefail
cd "$(dirname "$0")/../../.."
only=${1:-all}
press=build/press
clang -fobjc-arc -framework ApplicationServices -framework Foundation apps/mac/scripts/press.m -o "$press"
seconds=60
nib=build/Moppling.app/Contents/MacOS/nib

cpu_seconds() { ps -o time= -p "$1" | awk -F: '{ s = 0; for (i = 1; i <= NF; i++) s = s * 60 + $i; print s }'; }

idle() {
	local data pid before after memory
	data=$(mktemp -d)
	NIB_DATA="$data/Moppling" "$nib" 2>/dev/null &
	pid=$!
	sleep 3
	before=$(cpu_seconds "$pid")
	sleep "$seconds"
	after=$(cpu_seconds "$pid")
	memory=$(footprint "$pid" 2>/dev/null | awk '/Footprint:/ { for (i = 1; i < NF; i++) if ($i == "Footprint:") print $(i + 1), $(i + 2) }')
	echo "idle $1: $(echo "$before $after $seconds" | awk '{ printf "%.2f", ($2 - $1) / $3 * 100 }')% of one core over $seconds s, $memory"
	kill "$pid"
	wait "$pid" 2>/dev/null || true
}

uptime
# Each run is its own process and hardly uses the processor, so they do not disturb each other.
if [ "$only" = all ]; then idle 1 & idle 2 & idle 3 & wait; fi

for run in 1 2 3; do
	data=$(mktemp -d)
	NIB_DATA="$data/Moppling" NIB_FRAMES=1 "$nib" 2>"$data/log" &
	pid=$!
	sleep 2
	opened=0
	for _ in $(seq 12); do
		"$press" "$pid" "Open Moppling. Idle" >/dev/null && opened=$((opened + 1))
		sleep 0.45
		"$press" "$pid" "Close Moppling" >/dev/null || true
		sleep 0.45
	done
	kill "$pid"
	wait "$pid" 2>/dev/null || true
	echo "expanding $run: $opened of 12 opened. $(grep '^frames' "$data/log" || echo 'no frames')"
done
