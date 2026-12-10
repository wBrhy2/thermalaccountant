#!/bin/sh
# Release guard for the tag-gated GitHub mirror (.gitlab-ci.yml,
# mirror-to-github). Runs inside the release job before anything is pushed.
#
# Fails unless:
#   1. the tag looks like vX.Y.Z (no pre-release suffixes, no extraneous dots)
#   2. the tag equals "v" + __version__ in the repo-root __version__.py
#   3. the manifest.json "version" field and const.py VERSION equal it too
#      (HACS metadata and the runtime value must not drift from the tag)
#   4. when a base ref is given, the tag sits on it (default: HEAD), so the
#      GitHub push of that commit to refs/heads/main is a fast-forward
#
# Usage: scripts/ci_release_guard.sh [tag] [base-ref] [target-rev]
#   tag         defaults to $CI_COMMIT_TAG
#   base-ref    optional, e.g. origin/main (skip the check when empty)
#   target-rev  optional, defaults to the tag's commit, then HEAD
#
# Portable POSIX sh on purpose: the job image is alpine, not bash.
set -eu

tag="${1:-${CI_COMMIT_TAG:-}}"
base="${2:-}"
target="${3:-HEAD}"

if [ -z "$tag" ]; then
  echo "ERROR - no tag given: pass one as \$1 or set CI_COMMIT_TAG"
  exit 1
fi

if ! printf '%s' "$tag" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+$'; then
  echo "ERROR - tag $tag is not a vX.Y.Z release tag"
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)

# 2. the release anchor: repo-root __version__.py
anchor="$root/__version__.py"
version=$(sed -n 's/^__version__ *= *"\([^"]*\)".*/\1/p' "$anchor" | head -n 1)

if [ -z "$version" ]; then
  echo "ERROR - cannot read __version__ from $anchor"
  exit 1
fi

if [ "$tag" != "v$version" ]; then
  echo "ERROR - tag $tag does not match __version__ v$version in $anchor"
  echo "ERROR - bump __version__, commit, then tag that commit"
  exit 1
fi

# 3. no drift: manifest.json (HACS/HA) and const.py (runtime) must agree
manifest="$root/custom_components/thermalaccountant/manifest.json"
manifest_version=$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$manifest" | head -n 1)
if [ "$manifest_version" != "$version" ]; then
  echo "ERROR - manifest.json version '$manifest_version' != __version__ '$version'"
  echo "ERROR - keep $manifest in sync with $anchor"
  exit 1
fi

const="$root/custom_components/thermalaccountant/const.py"
const_version=$(sed -n 's/^VERSION *= *"\([^"]*\)".*/\1/p' "$const" | head -n 1)
if [ "$const_version" != "$version" ]; then
  echo "ERROR - const.py VERSION '$const_version' != __version__ '$version'"
  echo "ERROR - keep $const in sync with $anchor"
  exit 1
fi

if [ -n "$base" ]; then
  if ! command -v git >/dev/null 2>&1; then
    echo "ERROR - git is needed to compare the tag against $base"
    exit 1
  fi
  # Prefer the tag's own commit; fall back to HEAD when the tag ref is absent
  # (local checks before tagging).
  if [ "$target" = "HEAD" ] && git -C "$root" rev-parse --verify --quiet "refs/tags/$tag^{commit}" >/dev/null 2>&1; then
    target="refs/tags/$tag"
  fi
  if ! base_sha=$(git -C "$root" rev-parse --verify --quiet "$base^{commit}"); then
    echo "ERROR - cannot resolve $base (fetch it before running the guard)"
    exit 1
  fi
  if ! target_sha=$(git -C "$root" rev-parse --verify --quiet "$target^{commit}"); then
    echo "ERROR - cannot resolve $target"
    exit 1
  fi
  if [ "$base_sha" != "$target_sha" ]; then
    echo "ERROR - $tag is at $target_sha but $base is at $base_sha"
    echo "ERROR - re-tag at the tip of main so the GitHub push stays a fast-forward"
    exit 1
  fi
  echo "OK - $tag matches __version__ v$version (manifest + const in sync) and sits on $base"
else
  echo "OK - $tag matches __version__ v$version (manifest + const in sync)"
fi
