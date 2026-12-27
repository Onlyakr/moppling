#!/bin/bash
# Builds the app and packs it into build/Moppling.dmg, with its checksum beside it. Needs uv.
# Publishes nothing. The app is signed ad hoc, so macOS blocks its first opening on another Mac.
set -euo pipefail
cd "$(dirname "$0")/../../.."
apps/mac/scripts/bundle.sh
out=build/Moppling.dmg
rm -f "$out"
uv run --python 3.14 --locked apps/mac/scripts/dmg.py "$out"
hdiutil verify -quiet "$out"
(cd build && shasum -a 256 Moppling.dmg | tee Moppling.dmg.sha256)
