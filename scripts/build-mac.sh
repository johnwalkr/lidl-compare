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
# To put only the app's screen (safari/app-screen) and its large icons into the project that is already there,
# without making the project again and so without losing its signing settings:
#
#     ./scripts/build-mac.sh screen
#
# Written on Windows. On a Mac (macOS 27, Xcode 27) these have worked: the conversion, the
# "screen" part, and putting the team back from safari/team-id.txt. Still a best guess: the
# icon step, and taking the team from Xcode's own list of accounts.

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

# The app's icon. The converter makes the app's icons from the largest icon of the extension,
# which is 1024 pixels, the size the App Store asks for. To be sure, the 1024 and 512 pixel
# ones in the project are replaced by ours, and every size in the project is listed.
put_icon() {
echo "== The app's icon"
ICONS="$(find "$OUT/$APP_NAME" -type d -name "AppIcon.appiconset" -not -path "*/build/*" | head -n 1)"
if [ -z "$ICONS" ]; then
  echo "WARNING: no AppIcon set in the project, so the icon could not be checked."
  return 0
fi
BIG=0
for PNG in "$ICONS"/*.png; do
  [ -f "$PNG" ] || continue
  WIDTH="$(sips -g pixelWidth "$PNG" 2>/dev/null | awk '/pixelWidth/ {print $2}')"
  case "$WIDTH" in
    1024|512) cp "extension/icons/$WIDTH.png" "$PNG"; echo "$WIDTH pixels: replaced $(basename "$PNG")" ;;
    *) echo "${WIDTH:-?} pixels: $(basename "$PNG")" ;;
  esac
  if [ "$WIDTH" = "1024" ]; then BIG=1; fi
done
if [ "$BIG" -eq 0 ]; then
  echo "WARNING: the project has no 1024 pixel icon. The App Store will ask for one."
fi
}

# Signing. Apple's converter makes a project with no team, and with the Mac targets set to
# "Sign to Run Locally", which Safari does not list. So that these do not have to be chosen in
# Xcode after every run, the team is remembered and put back.
# The Team ID comes from, in this order: DEVELOPMENT_TEAM=... in front of the command, the
# file safari/team-id.txt, the project that is there before it is made again, or the paid
# team in Xcode's own list of accounts. It is kept
# in safari/team-id.txt, which is not in git.
TEAM=""
TEAM_FILE="$OUT/team-id.txt"
PBX=""

# Where the project keeps its settings. Xcode 27 writes them in project.xcproj, with lines
# like   "KEY": "value",   Older versions wrote project.pbxproj, with lines like   KEY = value;
# Both are looked for and both are handled. Sets PBX, to nothing when neither is found.
find_pbx() {
  PBX=""
  for NAME in project.xcproj project.pbxproj; do
    if [ -r "$OUT/$APP_NAME/$APP_NAME.xcodeproj/$NAME" ]; then
      PBX="$OUT/$APP_NAME/$APP_NAME.xcodeproj/$NAME"
      return 0
    fi
  done
  PBX="$(find "$OUT/$APP_NAME" \( -name "project.xcproj" -o -name "project.pbxproj" \) -not -path "*/build/*" 2>/dev/null | head -n 1)"
}

# Xcode keeps a list of the teams of the Apple accounts that are signed in. This picks the
# first one that is not a free "Personal Team". Prints nothing when there is none.
xcode_team() {
  defaults read com.apple.dt.Xcode 2>/dev/null | awk '
    /isFreeProvisioningTeam = 0;/ { paid = 1 }
    /isFreeProvisioningTeam = 1;/ { paid = 0 }
    /teamID = / && paid { id = $0; sub(/.*teamID = "?/, "", id); sub(/"?;.*/, "", id); print id; exit }
  '
}

find_team() {
  TEAM="${DEVELOPMENT_TEAM:-}"
  if [ -z "$TEAM" ] && [ -f "$TEAM_FILE" ]; then
    TEAM="$(tr -d ' \r\n' < "$TEAM_FILE")"
  fi
  find_pbx
  if [ -z "$TEAM" ] && [ -n "$PBX" ] && [ -r "$PBX" ]; then
    # The team used most in the project as it is now.
    TEAM="$(sed -n 's/.*DEVELOPMENT_TEAM"\{0,1\} *[=:] *"\{0,1\}\([A-Za-z0-9]\{10\}\)"\{0,1\}[;,].*/\1/p' "$PBX" \
      | sort | uniq -c | sort -rn | head -n 1 | awk '{print $2}')"
  fi
  if [ -z "$TEAM" ]; then
    # The paid team Xcode itself knows about, from Xcode's own settings on this Mac.
    TEAM="$(xcode_team)"
    if [ -n "$TEAM" ]; then echo "Team taken from Xcode's accounts."; fi
  fi
  case "$TEAM" in
    "") ;;
    *[!A-Za-z0-9]*) echo "WARNING: \"$TEAM\" does not look like a Team ID; not used."; TEAM="" ;;
  esac
  if [ -n "$TEAM" ] && [ "${#TEAM}" -ne 10 ]; then
    echo "WARNING: \"$TEAM\" does not look like a Team ID (ten characters); not used."
    TEAM=""
  fi
  if [ -n "$TEAM" ]; then echo "$TEAM" > "$TEAM_FILE"; fi
}

set_signing() {
  echo "== Signing settings"
  if [ -z "$TEAM" ]; then
    echo "No team is known yet, so the project has none. Choose the team once in Xcode"
    echo "(Signing & Capabilities, for each target), or put your ten-character Team ID in"
    echo "$TEAM_FILE. From the next run on, this script puts it back."
    return 0
  fi
  find_pbx
  if [ -z "$PBX" ] || [ ! -r "$PBX" ]; then
    echo "WARNING: the project's settings file (project.xcproj or project.pbxproj) was not found or cannot be read,"
    echo "so the team could not be put in; choose it in Xcode. What is in the project folder:"
    ls -la "$OUT/$APP_NAME" "$OUT/$APP_NAME/$APP_NAME.xcodeproj" 2>&1
    return 0
  fi
  echo "Settings file: $PBX"
  if ! awk -v team="$TEAM" '
    /DEVELOPMENT_TEAM"? *[=:]/ { next }
    { line = $0 }
    /CODE_SIGN_IDENTITY.*[=:] *"-"/ { sub(/"-"/, "\"Apple Development\"", line); certs++ }
    { print line }
    /PRODUCT_BUNDLE_IDENTIFIER"? *[=:]/ {
      indent = $0; sub(/"?PRODUCT_BUNDLE_IDENTIFIER.*/, "", indent)
      if ($0 ~ /"PRODUCT_BUNDLE_IDENTIFIER" *:/) print indent "\"DEVELOPMENT_TEAM\": \"" team "\","
      else print indent "DEVELOPMENT_TEAM = " team ";"
      teams++
    }
    END { printf "team put in %d places; \"Sign to Run Locally\" changed to Development in %d\n", teams, certs > "/dev/stderr" }
  ' "$PBX" > "$PBX.new"; then
    echo "WARNING: the signing settings could not be put in; choose them in Xcode."
    rm -f "$PBX.new"
    return 0
  fi
  mv "$PBX.new" "$PBX"
  echo "Team from $TEAM_FILE. To use another team, change that file or delete it."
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

find_team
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
put_icon
set_signing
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
  { put_screen && put_icon && echo "Done. Press Run in Xcode to see it."; } 2>&1 | tee "$LOG"
else
  main 2>&1 | tee "$LOG"
fi
