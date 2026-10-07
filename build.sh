#!/usr/bin/env bash
#
# Dựng và publish @edmicro/olkit lên NPM.
#
#   ./build.sh            dựng + publish ĐÚNG số ghi trong package.json
#   ./build.sh --bump     tăng patch trước rồi mới publish
#   ./build.sh --dry-run  dựng và kiểm gói, KHÔNG publish
#
# VÌ SAO BỎ TỰ TĂNG (2026-09-18): bản cũ luôn tăng patch trước khi publish, nên
# số ghi trong `package.json` KHÔNG BAO GIỜ là số lên registry. Đo hôm nay:
# file khai `1.1.0`, registry ở `1.0.20` — chạy deploy là nhảy thẳng `1.1.1`,
# bản `1.1.0` (chứa 82 commit) biến mất không dấu vết. Đặt số trong file rồi
# publish đúng số đó thì đọc `package.json` là biết sắp phát hành gì.
set -euo pipefail

# `ng` và `npx` nằm trong `node_modules/.bin`. `npm run deploy` tự thêm đường
# dẫn đó, nhưng chạy thẳng `./build.sh` thì không — thêm tay để cả hai lối đều
# chạy được.
PATH="$PWD/node_modules/.bin:$PATH"

BUMP=0
DRY=0
for arg in "$@"; do
  case "$arg" in
    --bump) BUMP=1 ;;
    --dry-run) DRY=1 ;;
    *) echo "Tham số lạ: $arg (chỉ nhận --bump, --dry-run)" >&2; exit 2 ;;
  esac
done

PKG=./projects/olkit/package.json

# ── 0. Tăng patch, CHỈ khi có --bump ─────────────────────────────────
if [ "$BUMP" -eq 1 ]; then
  node -e "
    const fs = require('fs');
    const p = '$PKG';
    const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
    const parts = pkg.version.split('.');
    parts[2] = parseInt(parts[2] || 0) + 1;
    pkg.version = parts.join('.');
    fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
    console.log('📦 Đã tăng lên: ' + pkg.version);
  "
fi

VERSION=$(node -p "require('$PKG').version")

# ── 1. Chặn publish đè bản đã có ─────────────────────────────────────
# NPM từ chối publish trùng phiên bản, nhưng nó chỉ báo ở BƯỚC CUỐI — sau khi
# đã build xong. Kiểm trước để hỏng thì hỏng sớm, và thông điệp nói rõ phải
# làm gì.
if [ "$DRY" -eq 0 ]; then
  if npm view "@edmicro/olkit@$VERSION" version >/dev/null 2>&1; then
    echo "✖ @edmicro/olkit@$VERSION ĐÃ CÓ trên registry." >&2
    echo "  Sửa số trong $PKG, hoặc chạy lại với --bump." >&2
    exit 1
  fi
fi

# ── 2. Dọn bản dựng cũ ───────────────────────────────────────────────
rm -rf dist/olkit

# ── 3. Dựng thư viện ─────────────────────────────────────────────────
ng build olkit

# ── 4. CSS gói rời ───────────────────────────────────────────────────
npx @tailwindcss/cli -i src/styles.css -o dist/olkit/olkit.css --minify

# ── 5. Kèm README và giấy phép ───────────────────────────────────────
cp projects/olkit/README.md dist/olkit/README.md
cp LICENSE dist/olkit/LICENSE
cp THIRD-PARTY-NOTICES dist/olkit/THIRD-PARTY-NOTICES
cp -r LICENSES dist/olkit/LICENSES

# ── 6. version.txt ───────────────────────────────────────────────────
echo "Version: $VERSION" > dist/olkit/version.txt
echo "Build Time: $(date +'%Y-%m-%d %H:%M:%S')" >> dist/olkit/version.txt

# ── 7. Kiểm gói TRƯỚC khi publish ────────────────────────────────────
# Thiếu CSS là lỗi đã xảy ra thật: các bản tới 1.0.14 publish mà KHÔNG có file
# CSS nào, người dùng làm theo tài liệu là lỗi ngay bước nhập CSS. Kiểm ở đây
# thì không tái diễn.
THIEU=0
for f in olkit.css README.md LICENSE THIRD-PARTY-NOTICES version.txt \
         styles/primitives.css styles/layout.css styles/tokens.css \
         styles/theme.css styles/isolation.css \
         styles/patterns.css styles/patterns/lines.svg styles/patterns/technology.svg \
         fesm2022 package.json; do
  if [ ! -e "dist/olkit/$f" ]; then
    echo "✖ Gói thiếu: $f" >&2
    THIEU=1
  fi
done

# File khai báo kiểu: ĐỌC đường dẫn từ `package.json` thay vì viết cứng.
# ng-packagr đặt nó ở `types/edmicro-olkit.d.ts`, không phải `index.d.ts` —
# viết cứng tên là kiểm nhầm file không tồn tại (đã mắc ở lần chạy đầu).
DTS=$(node -p "require('./dist/olkit/package.json').typings || require('./dist/olkit/package.json').types || ''")
if [ -z "$DTS" ]; then
  echo "✖ package.json của gói không khai typings/types" >&2
  THIEU=1
elif [ ! -e "dist/olkit/$DTS" ]; then
  echo "✖ Gói thiếu file kiểu: $DTS" >&2
  THIEU=1
fi

[ "$THIEU" -eq 1 ] && { echo "Dừng, không publish gói thiếu file." >&2; exit 1; }

# Phiên bản trong gói phải khớp — ng-packagr chép từ nguồn, lệch là dấu hiệu
# build ăn phải bản cũ.
DIST_VER=$(node -p "require('./dist/olkit/package.json').version")
if [ "$DIST_VER" != "$VERSION" ]; then
  echo "✖ Lệch phiên bản: nguồn $VERSION, gói $DIST_VER" >&2
  exit 1
fi

echo "✔ Gói đủ file · phiên bản $VERSION"

# ── 8. Publish ───────────────────────────────────────────────────────
if [ "$DRY" -eq 1 ]; then
  echo "— dry-run: KHÔNG publish. Xem nội dung gói:"
  (cd dist/olkit && npm pack --dry-run 2>&1 | tail -25)
  exit 0
fi

echo "🚀 Publish @edmicro/olkit v$VERSION lên NPM..."
cd dist/olkit
npm publish --access public
cd - > /dev/null

echo "🎉 Xong: @edmicro/olkit v$VERSION đã lên NPM."
