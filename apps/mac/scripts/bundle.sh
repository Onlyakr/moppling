#!/bin/bash
# Builds build/Moppling.app, signed ad hoc for this Mac.
set -euo pipefail
cd "$(dirname "$0")/../../.."
PATH="$HOME/.blood/bin:$PATH"

blood pkg fetch
blood build nib.app.main -o build/nib
blood build nib.approve.main -o build/nib-approve
blood build nib.app.preview.main -o build/preview

app=build/Moppling.app
new=$(mktemp -d build/bundle.XXXXXX)/Moppling.app
mkdir -p "$new/Contents/MacOS" "$new/Contents/Resources"
cp apps/mac/bundle/Info.plist "$new/Contents/Info.plist"
cp build/nib build/nib-approve "$new/Contents/MacOS/"
# The compiler puts its own library into the app, and the licenses of that ask to go along.
blood_home=$(dirname "$(readlink -f "$(command -v blood)")")
mkdir "$new/Contents/Resources/Licenses"
cp LICENSE "$new/Contents/Resources/Licenses/Moppling.txt"
cp "$blood_home/LICENSE" "$new/Contents/Resources/Licenses/Blood.txt"
cp "$blood_home/THIRD-PARTY-NOTICES.md" "$blood_home/UNICODE-LICENSE.txt" "$new/Contents/Resources/Licenses/"

icons="$(dirname "$new")/Moppling.iconset"
mkdir "$icons"
build/preview "$icons/full.png" icon
for size in 16 32 128 256 512; do
	sips -z "$size" "$size" "$icons/full.png" --out "$icons/icon_${size}x${size}.png" >/dev/null
	sips -z $((size * 2)) $((size * 2)) "$icons/full.png" --out "$icons/icon_${size}x${size}@2x.png" >/dev/null
done
rm "$icons/full.png"
iconutil -c icns "$icons" -o "$new/Contents/Resources/Moppling.icns"

# The hardened runtime keeps other programs from loading code into Moppling.
codesign --force --sign - --options runtime "$new/Contents/MacOS/nib-approve"
codesign --force --sign - --options runtime --entitlements apps/mac/bundle/entitlements.plist "$new"
codesign --verify --strict --deep "$new"

rm -rf "$app"
mv "$new" "$app"
rm -rf "$(dirname "$new")"
echo "ok: $app"
