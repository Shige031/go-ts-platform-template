#!/usr/bin/env bash

#
# リリースブランチ・PRを作成するスクリプト
#
#

set -Ceu

LF=$'\n'

FROM_BRANCH="develop"
BASE_BRANCH="main"

# 既存のブランチを上書きしないために既に存在していたらずらす
# 1つ目: YYYYMMDD
# 2つ目以降: YYYYMMDD-1, YYYYMMDD-2, ...
BASE_TAG="$(TZ="Asia/Tokyo" date +'%Y%m%d')"
TAG="${BASE_TAG}"
COUNTER=1
while git ls-remote --exit-code origin "refs/tags/release/${TAG}" >/dev/null 2>&1; do
  echo "Tag 'release/${TAG}' already exists. Incrementing counter..."
  TAG="${BASE_TAG}-${COUNTER}"
  COUNTER="$((COUNTER + 1))"
done

RELEASE_VERSION="${TAG}"
RELEASE_BRANCH="release/${RELEASE_VERSION}"

# BASE_BRANCHを最新の状態に更新
git switch "${BASE_BRANCH}"
git pull origin "${BASE_BRANCH}"
git switch -

# FROM_BRANCHに切り替えて最新の状態に更新
git switch "${FROM_BRANCH}"
git pull origin "${FROM_BRANCH}"

# リリースブランチを作成
git checkout -b "${RELEASE_BRANCH}"
# リリースブランチをプッシュ
git push --set-upstream origin "${RELEASE_BRANCH}"

CHANGELOG="$(git log --pretty=format:"- %s" "${BASE_BRANCH}..${RELEASE_BRANCH}")"
PR_BODY="${RELEASE_VERSION}${LF}${LF}${CHANGELOG}"

echo "${PR_BODY}"

gh pr create \
  --base "${BASE_BRANCH}" \
  --head "${RELEASE_BRANCH}" \
  --title "Release ${RELEASE_VERSION}" \
  --body "${PR_BODY}" \
  --label "release" \
  --draft=false
