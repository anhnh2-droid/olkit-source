#!/usr/bin/env bash
#
# Build docs app rồi deploy lên https://ol-kit.onluyen.vip — kèm trạng thái.
#
#   bash build_docs.sh             build + deploy + chờ trang chạy bản mới
#   DRY_RUN=1 bash build_docs.sh   làm hết trừ commit/push (thử an toàn)
#
# Đường đi: build → chép vào repo deploy (`dist/`) → commit + push `master` →
# CircleCI đẩy `dist/` lên Cloudflare Pages → script hỏi trang tới khi
# `index.html` trỏ đúng file `main-*.js` vừa build.
#
# Biến môi trường (đều có mặc định):
#   DEPLOY_REPO   repo deploy (SSH — máy dev thường không có mật khẩu HTTPS)
#   DEPLOY_DIR    chỗ giữ bản clone repo deploy
#   SITE_URL      trang để kiểm trạng thái
#   DEPLOY_WAIT   số giây tối đa chờ trang lên bản mới (mặc định 600)
#   ALLOW_DIRTY=1 cho build khi không ở master / còn thay đổi chưa commit
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

DEPLOY_REPO="${DEPLOY_REPO:-git@gitlab.edmicro.io:onluyenpub/ol-kit.onluyen.vip.git}"
DEPLOY_DIR="${DEPLOY_DIR:-$ROOT/../olkit-deploy}"
SITE_URL="${SITE_URL:-https://ol-kit.onluyen.vip}"
DEPLOY_WAIT="${DEPLOY_WAIT:-600}"
DRY_RUN="${DRY_RUN:-0}"
ALLOW_DIRTY="${ALLOW_DIRTY:-0}"
BUILD_DIR="$ROOT/dist/olkit-source/browser"
STARTED=$(date +%s)

step() { printf '\n\033[1;34m▶ %s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✔\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m⚠\033[0m %s\n' "$*"; }
fail() {
  printf '\n\033[1;31m✘ %s\033[0m\n' "$*" >&2
  exit 1
}
elapsed() { echo "$(($(date +%s) - STARTED))s"; }
main_of() { grep -oE 'main-[A-Za-z0-9_-]+\.js' "$1" | head -1; }

# ── 1. Kiểm trước khi build ──────────────────────────────────────────────
step "1/5 Kiểm trước khi build"

BRANCH="$(git branch --show-current)"
if [ "$ALLOW_DIRTY" != 1 ]; then
  [ "$BRANCH" = master ] || fail "Đang ở nhánh '$BRANCH' — chỉ deploy từ master (hoặc ALLOW_DIRTY=1)."
  [ -z "$(git status --porcelain)" ] || fail "Còn thay đổi chưa commit — commit hoặc stash trước (hoặc ALLOW_DIRTY=1)."
  git fetch -q origin master
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/master)" ] ||
    fail "master local khác origin/master — pull/push cho khớp để bản deploy đúng bản trên GitLab."
  ok "master sạch, khớp origin/master"
else
  warn "ALLOW_DIRTY=1 — deploy từ '$BRANCH', có thể kèm thay đổi chưa commit"
fi
SOURCE_SHA="$(git rev-parse --short HEAD)"

git ls-remote "$DEPLOY_REPO" >/dev/null 2>&1 ||
  fail "Không vào được repo deploy $DEPLOY_REPO — kiểm SSH key / quyền GitLab."
ok "vào được repo deploy"

if [ ! -f "$ROOT/public/favicon.ico" ]; then
  warn "Thiếu public/ (bị .gitignore) — favicon và icon tĩnh sẽ giữ lại từ bản deploy trước"
fi

# ── 2. Build ─────────────────────────────────────────────────────────────
step "2/5 Build docs app ($SOURCE_SHA)"
rm -rf "$ROOT/dist/olkit-source"
npm run build
[ -f "$BUILD_DIR/index.html" ] || fail "Build xong nhưng không thấy $BUILD_DIR/index.html"
NEW_MAIN="$(main_of "$BUILD_DIR/index.html")"
[ -n "$NEW_MAIN" ] || fail "Không đọc được main-*.js trong index.html vừa build"
ok "build xong: $NEW_MAIN · $(find "$BUILD_DIR" -type f | wc -l | tr -d ' ') file · $(du -sh "$BUILD_DIR" | cut -f1)"

# ── 3. Chuẩn bị repo deploy ──────────────────────────────────────────────
step "3/5 Chuẩn bị repo deploy"
if [ -d "$DEPLOY_DIR/.git" ]; then
  [ -z "$(git -C "$DEPLOY_DIR" status --porcelain)" ] ||
    fail "$DEPLOY_DIR còn thay đổi dở — xem lại rồi dọn trước khi deploy."
  git -C "$DEPLOY_DIR" remote set-url origin "$DEPLOY_REPO"
  git -C "$DEPLOY_DIR" checkout -q master
  git -C "$DEPLOY_DIR" pull -q --ff-only origin master
else
  git clone -q "$DEPLOY_REPO" "$DEPLOY_DIR"
fi
cd "$DEPLOY_DIR"
OLD_MAIN="$(main_of dist/index.html 2>/dev/null || true)"
ok "repo deploy ở $(git rev-parse --short HEAD) · đang chạy ${OLD_MAIN:-?}"

# ── 4. Chép bản build, commit, push ──────────────────────────────────────
step "4/5 Chép bản build vào dist/ và đẩy lên"
rm -rf dist
mkdir dist
cp -R "$BUILD_DIR/." dist/

# File tĩnh (favicon, icons/…) đến từ public/ — thư mục bị .gitignore nên máy
# nào không có thì bản build thiếu chúng (deploy 2026-10-05 đã mất favicon vì
# vậy). Khi đó lấy lại từ LỊCH SỬ repo deploy: bản gần nhất từng có file đó.
# File băm tên (chunk/main/…), index.html và assets/ luôn theo bản build mới.
is_static() {
  case "$1" in
  dist/index.html | dist/assets/* | dist/chunk-*.js | dist/main-*.js | dist/polyfills-*.js | dist/styles-*.css) return 1 ;;
  esac
  return 0
}
if [ ! -d "$ROOT/public" ]; then
  RESTORED=" "
  while IFS= read -r line; do
    case "$line" in
    "") continue ;;
    commit\ *) commit="${line#commit }" ;;
    *)
      f="$line"
      if is_static "$f" && [ ! -e "$f" ] && [ "${RESTORED#* "$f" }" = "$RESTORED" ]; then
        git checkout -q "$commit^" -- "$f"
        RESTORED="$RESTORED$f "
        warn "lấy lại $f từ bản deploy ${commit:0:7}^ (máy không có public/)"
      fi
      ;;
    esac
  done < <(git log --diff-filter=D --format='commit %H' --name-only -- dist/)
fi

git add -A
if git diff --cached --quiet; then
  ok "Bản build giống hệt bản đang deploy — không có gì để đẩy."
  printf '\n\033[1;32m✔ Trang đã ở bản mới nhất (%s).\033[0m\n' "$NEW_MAIN"
  exit 0
fi
printf '%s · olkit-source %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$SOURCE_SHA" >version.txt
git add version.txt
ok "$(git diff --cached --name-only | wc -l | tr -d ' ') file thay đổi"

if [ "$DRY_RUN" = 1 ]; then
  git reset -q --hard HEAD
  printf '\n\033[1;33m● DRY_RUN=1 — đã build và chuẩn bị đủ, KHÔNG commit/push. %s → %s\033[0m\n' \
    "${OLD_MAIN:-?}" "$NEW_MAIN"
  exit 0
fi

AUTHOR_NAME="$(git -C "$ROOT" config user.name || echo deploy)"
AUTHOR_EMAIL="$(git -C "$ROOT" config user.email || echo deploy@localhost)"
git -c user.name="$AUTHOR_NAME" -c user.email="$AUTHOR_EMAIL" \
  commit -q -m "docs: deploy $(date '+%Y-%m-%d %H:%M:%S') — olkit-source $SOURCE_SHA"
git push -q origin master
ok "đã push $(git rev-parse --short HEAD) lên repo deploy — CircleCI sẽ đẩy lên Cloudflare Pages"

# ── 5. Chờ trang chạy bản mới ────────────────────────────────────────────
step "5/5 Chờ $SITE_URL lên bản mới (tối đa ${DEPLOY_WAIT}s)"
WAIT_START=$(date +%s)
while :; do
  LIVE_MAIN="$(curl -fsS -m 15 -H 'Cache-Control: no-cache' "$SITE_URL/?_=$(date +%s)" 2>/dev/null |
    grep -oE 'main-[A-Za-z0-9_-]+\.js' | head -1 || true)"
  WAITED=$(($(date +%s) - WAIT_START))
  if [ "$LIVE_MAIN" = "$NEW_MAIN" ]; then
    ok "trang đã chạy $NEW_MAIN sau ${WAITED}s"
    break
  fi
  if [ "$WAITED" -ge "$DEPLOY_WAIT" ]; then
    fail "Sau ${DEPLOY_WAIT}s trang vẫn chạy ${LIVE_MAIN:-?} (chờ $NEW_MAIN). Xem job CircleCI của repo deploy."
  fi
  printf '  … %3ss — trang còn %s\n' "$WAITED" "${LIVE_MAIN:-không đọc được}"
  sleep 15
done

for url_path in "/" "/$NEW_MAIN" "/onluyenv4"; do
  code="$(curl -s -o /dev/null -m 15 -w '%{http_code}' "$SITE_URL$url_path")"
  if [ "$code" = 200 ]; then ok "$url_path → 200"; else warn "$url_path → $code"; fi
done

printf '\n\033[1;32m✔ Deploy xong trong %s\033[0m\n' "$(elapsed)"
printf '  nguồn   : olkit-source %s\n' "$SOURCE_SHA"
printf '  deploy  : %s\n' "$(git rev-parse --short HEAD)"
printf '  bản     : %s → %s\n' "${OLD_MAIN:-?}" "$NEW_MAIN"
printf '  trang   : %s\n' "$SITE_URL"
