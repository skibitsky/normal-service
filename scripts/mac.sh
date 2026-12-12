#!/bin/bash
set -euo pipefail
app="Normal Service.app"
dest="$app/Contents"
mkdir -p "$dest/MacOS" "$dest/Resources" build/Radio.iconset
npm run check
npm run build
cp 'Normal Service.html' "$dest/Resources/Game.html"
cp native/Info.plist "$dest/"
if [[ ! -f build/Radio.icns || native/Icon.swift -nt build/Radio.icns ]]; then
  swiftc -module-cache-path build/swift-cache native/Icon.swift -o build/MakeIcon
  build/MakeIcon build/Radio.iconset
  iconutil -c icns build/Radio.iconset -o build/Radio.icns
fi
cp build/Radio.icns "$dest/Resources/"
swiftc -parse-as-library -swift-version 5 -O -module-cache-path build/swift-cache -target arm64-apple-macosx13.3 native/Main.swift native/Controller.swift -o "$dest/MacOS/NormalService"
codesign --force --sign - "$app"
codesign --verify --deep --strict --verbose=2 "$app"
plutil -lint "$dest/Info.plist"
