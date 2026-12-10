#!/bin/sh
# Create the GitHub Release for a tag that mirror-to-github just pushed.
# The GitHub `release: published` event then triggers
# .github/workflows/release.yml to build the frontend and upload the zip.
#
# Requires:
#   CI_COMMIT_TAG or $1 - a vX.Y.Z tag
#   GITHUB_RELEASE_TOKEN - a GitHub PAT with contents:write on the repo
#   GITHUB_REPO_SLUG - owner/repo, e.g. wBrhy2/thermalaccountant
#
# Idempotent: re-running after a partial failure reuses an existing release.
set -eu

tag="${1:-${CI_COMMIT_TAG:-}}"
if [ -z "$tag" ]; then
  echo "ERROR - no tag given: pass it as \$1 or set CI_COMMIT_TAG"
  exit 1
fi
if ! printf '%s' "$tag" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+$'; then
  echo "ERROR - tag $tag is not a vX.Y.Z release tag"
  exit 1
fi
: "${GITHUB_RELEASE_TOKEN:?ERROR - GITHUB_RELEASE_TOKEN is empty: add a GitHub PAT with contents:write as a protected masked variable}"
: "${GITHUB_REPO_SLUG:?ERROR - GITHUB_REPO_SLUG is empty: set it to owner/repo}"

api="https://api.github.com/repos/$GITHUB_REPO_SLUG"
auth="Authorization: token $GITHUB_RELEASE_TOKEN"
accept="Accept: application/vnd.github+json"
version="X-GitHub-Api-Version: 2022-11-28"

# 1. reuse an existing release (a re-run after a partial failure)
status=$(curl -sS -o /dev/null -w '%{http_code}' -H "$auth" -H "$accept" -H "$version" \
  "$api/releases/tags/$tag")
case "$status" in
  200)
    echo "RELEASE $tag already exists on GitHub"
    exit 0
    ;;
  404)
    ;;
  *)
    echo "ERROR - cannot check GitHub release $tag (HTTP $status)"
    exit 1
    ;;
esac

# 2. create it. GitHub generates notes from commits since the previous tag.
body=$(printf '{"tag_name":"%s","name":"%s","generate_release_notes":true,"draft":false,"prerelease":false}' \
  "$tag" "$tag")
if ! curl -sS -f -X POST -H "$auth" -H "$accept" -H "$version" \
  -H "Content-Type: application/json" -d "$body" "$api/releases" >/dev/null; then
  # A concurrent publish may have won the race; accept only if the release is there.
  status=$(curl -sS -o /dev/null -w '%{http_code}' -H "$auth" -H "$accept" -H "$version" \
    "$api/releases/tags/$tag")
  if [ "$status" != "200" ]; then
    echo "ERROR - cannot create GitHub release $tag (HTTP $status on recheck)"
    exit 1
  fi
fi
echo "CREATED GitHub release $tag (release:published builds and uploads the asset)"
