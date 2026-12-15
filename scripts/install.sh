#!/bin/sh
# macOS/Linux bootstrap for dsh-pojia-plugin: download -> SHA256 -> install via official CLI.
# Never applies patches, never restarts DSH.
set -eu

VERSION="1.0.0"
REPO="bierlan/dsh-pojia-plugin"
BASE="https://github.com/$REPO/releases/download/v$VERSION"
ARCHIVE="dsh-pojia-plugin-$VERSION.tgz"
SUMS="SHA256SUMS.txt"
PROFILE="${POJIA_PROFILE:-desktop}"

for arg do
  case "$arg" in
    --help|-h)
      cat <<'HELP'
Usage: sh scripts/install.sh [--dry-run] [--profile=NAME]
       sh scripts/install.sh --archive=/path/pkg.tgz --sha256=HEX [--profile=NAME]

Downloads the release tarball from GitHub and verifies SHA256 before installing
with the official `dsh plugin --profile <profile> add <tarball>` command.

Env:
  POJIA_PROFILE      profile name (default: desktop; web users set web)
  POJIA_DSH_CLI      dsh launcher (default: dsh on PATH)
  POJIA_WORKDIR      download directory (default: a temp dir)

Dry-run checks prerequisites, downloads and verifies the checksum only.
It does not install, does not modify any profile and does not restart DSH.
HELP
      exit 0 ;;
    --dry-run) DRY=1 ;;
    --profile=*) PROFILE="${arg#--profile=}" ;;
    --archive=*) LOCAL_ARCHIVE="${arg#--archive=}" ;;
    --sha256=*) EXPECT_SHA="${arg#--sha256=}" ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

DRY="${DRY:-0}"

# Resolve dsh CLI.
DSH_CLI="${POJIA_DSH_CLI:-$(command -v dsh || true)}"
if [ -z "$DSH_CLI" ] || [ ! -f "$DSH_CLI" ]; then
  echo "DSH CLI not found. Install DSH first or set POJIA_DSH_CLI." >&2
  exit 1
fi

WORKDIR="${POJIA_WORKDIR:-$(mktemp -d)}"
mkdir -p "$WORKDIR"

if [ -n "${LOCAL_ARCHIVE:-}" ]; then
  cp "$LOCAL_ARCHIVE" "$WORKDIR/$ARCHIVE"
  echo "Using local archive: $LOCAL_ARCHIVE"
else
  echo "Downloading $BASE/$ARCHIVE ..."
  if command -v curl >/dev/null 2>&1; then
    curl -fSL --connect-timeout 20 --max-time 120 "$BASE/$ARCHIVE" -o "$WORKDIR/$ARCHIVE"
    curl -fSL --connect-timeout 20 --max-time 60 "$BASE/$SUMS" -o "$WORKDIR/$SUMS"
  elif command -v wget >/dev/null 2>&1; then
    wget -q -T 120 -O "$WORKDIR/$ARCHIVE" "$BASE/$ARCHIVE"
    wget -q -T 60 -O "$WORKDIR/$SUMS" "$BASE/$SUMS"
  else
    echo "Need curl or wget." >&2; exit 1
  fi
fi

# Verify SHA256.
if [ -n "${EXPECT_SHA:-}" ]; then
  ACTUAL="$(shasum -a 256 "$WORKDIR/$ARCHIVE" 2>/dev/null | awk '{print $1}' || sha256sum "$WORKDIR/$ARCHIVE" | awk '{print $1}')"
  [ "$ACTUAL" = "$EXPECT_SHA" ] || { echo "SHA256 mismatch: $ACTUAL" >&2; exit 1; }
elif [ -f "$WORKDIR/$SUMS" ]; then
  (cd "$WORKDIR" && (shasum -a 256 -c "$SUMS" 2>/dev/null || sha256sum -c "$SUMS"))
else
  echo "No SHA256SUMS and no --sha256; refusing to install unverified archive." >&2
  exit 1
fi

echo "SHA256 verified: $WORKDIR/$ARCHIVE"

if [ "$DRY" = "1" ]; then
  echo "Dry-run OK. Prerequisites, download and checksum passed."
  echo "Nothing installed. No DSH restart performed."
  exit 0
fi

# Install via official CLI. Preserves other bundles and settings.
echo "Installing with profile '$PROFILE' ..."
"$DSH_CLI" plugin --profile "$PROFILE" add "$WORKDIR/$ARCHIVE"
echo "Installed dsh-pojia-plugin $VERSION into profile '$PROFILE'."
echo "Fully quit and reopen DSH, then select 'Pojia mode' in a NEW session."
