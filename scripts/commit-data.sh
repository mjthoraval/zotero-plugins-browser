#!/usr/bin/env bash
# Commit the given data files if they changed, and push -- safely when another
# data job pushes at the same time. Used by every workflow in .github/workflows.
#
#   bash scripts/commit-data.sh "chore: update issue counts" issues.json
#
# Each job writes its own files, so a rebase onto a commit another job pushed
# meanwhile never conflicts: pull --rebase, push, and try again a few times if
# yet another push slipped in between ("Updates were rejected ... fetch first",
# seen on 2026-12-08 when two jobs finished together).
set -euo pipefail

msg="$1"; shift
branch="${GITHUB_REF_NAME:-main}"

git add -- "$@"
if git diff --cached --quiet -- "$@"; then
  echo "No change in $*."
  exit 0
fi

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git commit -m "$msg" -- "$@"

for attempt in 1 2 3 4 5; do
  if git pull --rebase --quiet origin "$branch" && git push origin "HEAD:$branch"; then
    exit 0
  fi
  git rebase --abort 2>/dev/null || true
  echo "Push attempt $attempt failed; retrying."
  sleep $((attempt * 5 + RANDOM % 5))
done
echo "Could not push after 5 attempts." >&2
exit 1
