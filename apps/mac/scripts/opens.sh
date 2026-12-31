#!/bin/bash
# Opens build/Moppling.app the way a person does, goes through its pages and takes a picture of each: opens.sh FOLDER.
# For a Mac that nobody is using, because it takes the keyboard. The terminal needs the Accessibility permission.
set -euo pipefail
out=$(mkdir -p "$1" && cd "$1" && pwd)
cd "$(dirname "$0")/../../.."
clang -fobjc-arc -framework ApplicationServices -framework Foundation apps/mac/scripts/press.m -o build/press
data=$(mktemp -d)
open -n build/Moppling.app --env NIB_DATA="$data/Moppling"
sleep 5
pid=$(pgrep -f 'Moppling.app/Contents/MacOS/nib$')
screencapture -x "$out/closed.png"
build/press "$pid" "Open Moppling. Idle"
for page in Focus Chat Look Settings; do
	sleep 1
	build/press "$pid" "$page"
	sleep 1
	screencapture -x "$out/$page.png"
done
build/press "$pid" "Close Moppling"
sleep 1
kill "$pid"
echo "ok: opened on macOS $(sw_vers -productVersion)"
