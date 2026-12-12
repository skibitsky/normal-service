#!/bin/bash
set -euo pipefail
bash scripts/mac.sh
release="build/distribution/Normal Service"
mkdir -p "$release"
ditto 'Normal Service.app' "$release/Normal Service.app"
cp 'Normal Service.html' 'Read Me.txt' "$release/"
cp art/NOTICE.md "$release/Sound credit.md"
ditto -c -k --sequesterRsrc --keepParent "$release" 'Normal Service.zip'
unzip -tq 'Normal Service.zip'
cmp "$release/Normal Service.app/Contents/Resources/Game.html" 'Normal Service.html'
codesign --verify --deep --strict --verbose=2 "$release/Normal Service.app"
