#!/bin/bash
# Makes the Safari version (macOS and iOS) of the extension. Run it on a Mac with Xcode:
#
#     ./scripts/build-mac.sh
#
# It first gets the newest version of the project with "git pull". Then it runs Apple's converter on the "extension" folder, which makes an Xcode project in
# safari/CrossCart with an app for macOS and one for iOS. The project uses the files in
# "extension" where they are, so a change there is in the next build; run this again only
# when a file is added to or removed from "extension".
#
# To put only the app's screen (safari/app-screen) into the project that is already there,
# without making the project again and so without losing its signing settings:
#
#     ./scripts/build-mac.sh screen
#
# Written on Windows. The conversion has worked on a Mac; the "screen" part is a best guess
# until it has.

set -u
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$0")/.."

# First get the newest version from GitHub, then start again, so that a newer copy of this
# script is the one that runs. In one block, so that it is read as a whole before the pull
# can change this file.
{
  if [ "${1:-}" = "--pulled" ]; then
    shift
  else
    echo "== Getting the newest version (git pull)"
    git pull --ff-only || echo "WARNING: git pull did not work. Carrying on with the files that are here."
    exec sh "$SELF" --pulled "$@"
  fi
}

APP_NAME="${APP_NAME:-CrossCart}"
BUNDLE_ID="${BUNDLE_ID:-com.johnwalkr.crosscart}"
OUT="safari"

# A copy of everything this prints goes to iCloud Drive, when it is there, so that it can be
# read on the PC.
LOG="$OUT/build-mac.log"
CLOUD="$HOME/Library/Mobile Documents/com~apple~CloudDocs/macos-logs"
if [ -d "$CLOUD" ]; then
  mkdir -p "$CLOUD/lidl-compare"
  LOG="$CLOUD/lidl-compare/build-mac.log"
fi

# The app's only screen: Apple's converter makes one with an icon and one line of text.
# Ours, in safari/app-screen, says how to switch the extension on. Script.js stays Apple's.
put_screen() {
echo "== Putting our own screen into the app"
if [ ! -d "$OUT/$APP_NAME" ]; then
  echo "There is no project in $OUT/$APP_NAME yet. Run this script without \"screen\" first."
  return 1
fi
for FILE in Main.html Style.css; do
  TARGET="$(find "$OUT/$APP_NAME" -name "$FILE" -not -path "*/build/*" | head -n 1)"
  if [ -n "$TARGET" ]; then
    cp "$OUT/app-screen/$FILE" "$TARGET"
    echo "replaced $TARGET"
  else
    echo "WARNING: no $FILE in the project, so the app keeps Apple's standard screen."
    echo "The files that are there:"
    find "$OUT/$APP_NAME" \( -name "*.html" -o -name "*.css" -o -name "*.js" \) -not -path "*/build/*"
  fi
done
}

# Everything below is one function, so that all it prints can be sent to the log as well.
# (Written this way so that the script also runs with "sh scripts/build-mac.sh".)
main() {
echo "Log: $LOG"

echo "== Versions"
sw_vers
if ! xcodebuild -version; then
  echo "Xcode is not installed or not chosen. Install Xcode from the App Store, open it once,"
  echo "then run: sudo xcode-select -s /Applications/Xcode.app"
  exit 1
fi

echo "== Converting"
if ! xcrun safari-web-extension-converter extension \
  --project-location "$OUT" \
  --app-name "$APP_NAME" \
  --bundle-identifier "$BUNDLE_ID" \
  --swift --no-open --no-prompt --force; then
  echo "The converter failed."
  exit 1
fi

PROJECT="$OUT/$APP_NAME/$APP_NAME.xcodeproj"

put_screen
echo "== What the project holds"
xcodebuild -list -project "$PROJECT"

# Only a check that it compiles. It is not signed, so Safari will not load this build.
echo "== Compiling the macOS app, without signing"
xcodebuild -project "$PROJECT" -scheme "$APP_NAME (macOS)" -configuration Debug \
  -derivedDataPath "$OUT/build" CODE_SIGNING_ALLOWED=NO build > "$OUT/xcodebuild.log" 2>&1
BUILT=$?
grep -E "error:|warning: .*lidl|BUILD (SUCCEEDED|FAILED)" "$OUT/xcodebuild.log" | head -n 60
echo "-- the last lines:"
tail -n 25 "$OUT/xcodebuild.log"
if [ "$BUILT" -eq 0 ]; then
  echo "== Compiled."
else
  echo "== Compiling failed. The lines above say why; all of it is in $OUT/xcodebuild.log"
fi

echo
echo "Next: open \"$PROJECT\" and follow \"Safari on macOS and iOS\" in the README."
open "$PROJECT"
}

if [ "${1:-}" = "screen" ]; then
  { put_screen && echo "Done. Press Run in Xcode to see it."; } 2>&1 | tee "$LOG"
else
  main 2>&1 | tee "$LOG"
fi
