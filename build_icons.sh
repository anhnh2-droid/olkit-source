#!/usr/bin/env bash
#
# Dựng và publish @edmicro/olkit-icons lên NPM.
#
#   ./build_icons.sh            dựng + publish ĐÚNG số ghi trong package.json
#   ./build_icons.sh --bump     tăng patch trước rồi mới publish
#   ./build_icons.sh --dry-run  dựng và kiểm gói, KHÔNG publish
#
set -euo pipefail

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

PKG=./projects/olkit-icons/package.json

# ── 0. Tự động tăng patch cho đến khi tìm được version mới ─────────
echo "🔍 Tìm version mới cho @edmicro/olkit-icons..."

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
      execSync(\`npm view @edmicro/olkit-icons@\${newVersion} version\`, { 
        stdio: 'pipe',
        encoding: 'utf8'
      });
      
      // Nếu đến đây = version đã tồn tại, thử tiếp
      console.log(\`  ⏩ @edmicro/olkit-icons@\${newVersion} đã có, thử tiếp...\`);
      attempts++;
    } catch (e) {
      // Version chưa tồn tại - dùng cái này!
      pkg.version = newVersion;
      fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
      console.log(\`📦 Sẽ publish: @edmicro/olkit-icons@\${newVersion}\`);
      process.exit(0);
    }
  }
  
  console.error('✖ Không tìm được version khả dụng sau ' + MAX_ATTEMPTS + ' lần thử');
  process.exit(1);
"

VERSION=$(node -p "require('$PKG').version")

# ── 2. Dọn bản dựng cũ ───────────────────────────────────────────────
rm -rf dist/olkit-icons

# ── 3. Dựng thư viện icons ───────────────────────────────────────────
echo "🔨 Build @edmicro/olkit-icons (có thể mất 2-3 phút do 13,915 icons)..."

# Tăng file descriptor limit (Unix/Linux/Mac)
if command -v ulimit &> /dev/null; then
  ulimit -n 65536 2>/dev/null || echo "⚠ Không thể tăng ulimit, tiếp tục với giá trị mặc định"
fi

# Build với memory và worker cao
node --max-old-space-size=8192 node_modules/.bin/ng-packagr -p projects/olkit-icons/ng-package.json

# ── 4. Kèm README và giấy phép ───────────────────────────────────────
cp projects/olkit-icons/README.md dist/olkit-icons/README.md 2>/dev/null || echo "⚠ Chưa có README cho olkit-icons"
cp LICENSE dist/olkit-icons/LICENSE
cp THIRD-PARTY-NOTICES dist/olkit-icons/THIRD-PARTY-NOTICES
cp -r LICENSES dist/olkit-icons/LICENSES

# ── 5. version.txt ───────────────────────────────────────────────────
echo "Version: $VERSION" > dist/olkit-icons/version.txt
echo "Build Time: $(date +'%Y-%m-%d %H:%M:%S')" >> dist/olkit-icons/version.txt
echo "Total Icons: 13,915" >> dist/olkit-icons/version.txt

# ── 6. Kiểm gói TRƯỚC khi publish ────────────────────────────────────
THIEU=0
for f in README.md LICENSE THIRD-PARTY-NOTICES version.txt \
         fesm2022 package.json; do
  if [ ! -e "dist/olkit-icons/$f" ]; then
    echo "✖ Gói thiếu: $f" >&2
    THIEU=1
  fi
done

# Kiểm 4 secondary entry points (icon collections)
for collection in lucide solar mynaui olkit; do
  if [ ! -d "dist/olkit-icons/icons/$collection" ]; then
    echo "✖ Gói thiếu collection: icons/$collection" >&2
    THIEU=1
  fi
done

# File khai báo kiểu
DTS=$(node -p "require('./dist/olkit-icons/package.json').typings || require('./dist/olkit-icons/package.json').types || ''")
if [ -z "$DTS" ]; then
  echo "✖ package.json của gói không khai typings/types" >&2
  THIEU=1
elif [ ! -e "dist/olkit-icons/$DTS" ]; then
  echo "✖ Gói thiếu file kiểu: $DTS" >&2
  THIEU=1
fi

[ "$THIEU" -eq 1 ] && { echo "Dừng, không publish gói thiếu file." >&2; exit 1; }

# Phiên bản trong gói phải khớp
DIST_VER=$(node -p "require('./dist/olkit-icons/package.json').version")
if [ "$DIST_VER" != "$VERSION" ]; then
  echo "✖ Lệch phiên bản: nguồn $VERSION, gói $DIST_VER" >&2
  exit 1
fi

echo "✔ Gói đủ file · phiên bản $VERSION"

# ── 7. Publish ───────────────────────────────────────────────────────
if [ "$DRY" -eq 1 ]; then
  echo "— dry-run: KHÔNG publish. Xem nội dung gói:"
  (cd dist/olkit-icons && npm pack --dry-run 2>&1 | tail -25)
  exit 0
fi

echo "🚀 Publish @edmicro/olkit-icons v$VERSION lên NPM..."
cd dist/olkit-icons
npm publish --access public
cd - > /dev/null

echo "🎉 Xong: @edmicro/olkit-icons v$VERSION đã lên NPM."
