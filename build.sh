#!/usr/bin/env bash
#
# Dựng và publish @edmicro/olkit (CORE - không bao gồm icons) lên NPM.
# Icons đã được tách sang @edmicro/olkit-icons, dùng ./build_icons.sh để build.
#
#   ./build.sh            dựng + publish ĐÚNG số ghi trong package.json
#   ./build.sh --bump     tăng patch trước rồi mới publish
#   ./build.sh --dry-run  dựng và kiểm gói, KHÔNG publish
#
# LƯU Ý: @edmicro/olkit phụ thuộc vào @edmicro/olkit-icons làm peerDependency.
# User phải cài cả 2 packages: npm install @edmicro/olkit @edmicro/olkit-icons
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

# ── 0. Tự động tăng patch cho đến khi tìm được version mới ─────────
echo "🔍 Tìm version mới..."

node -e "
  const fs = require('fs');
  const { execSync } = require('child_process');
  const p = '$PKG';
  const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
  
  // Parse version hiện tại
  const parts = pkg.version.split('.');
  let major = parseInt(parts[0] || 0);
  let minor = parseInt(parts[1] || 0);
  let patch = parseInt(parts[2] || 0);
  
  // Tăng patch cho đến khi tìm được version chưa có trên NPM
  let attempts = 0;
  const MAX_ATTEMPTS = 10;
  
  while (attempts < MAX_ATTEMPTS) {
    patch++;
    const newVersion = \`\${major}.\${minor}.\${patch}\`;
    
    try {
      // Kiểm tra version đã tồn tại chưa
      execSync(\`npm view @edmicro/olkit@\${newVersion} version\`, { 
        stdio: 'pipe',
        encoding: 'utf8'
      });
      
      // Nếu đến đây = version đã tồn tại, thử tiếp
      console.log(\`  ⏩ @edmicro/olkit@\${newVersion} đã có, thử tiếp...\`);
      attempts++;
    } catch (e) {
      // Version chưa tồn tại - dùng cái này!
      pkg.version = newVersion;
      fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
      console.log(\`📦 Sẽ publish: @edmicro/olkit@\${newVersion}\`);
      process.exit(0);
    }
  }
  
  console.error('✖ Không tìm được version khả dụng sau ' + MAX_ATTEMPTS + ' lần thử');
  process.exit(1);
"

VERSION=$(node -p "require('$PKG').version")

# ── 2. Dọn bản dựng cũ ───────────────────────────────────────────────
rm -rf dist/olkit

# ── 3. Dựng thư viện ─────────────────────────────────────────────────
node --max-old-space-size=4096 node_modules/@angular/cli/bin/ng build olkit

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
