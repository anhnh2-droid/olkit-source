#!/usr/bin/env bash
#
# Build & Publish @edmicro/olkit lên NPM
# Cách dùng:
#   ./build.sh            dựng + publish
#   ./build.sh --dry-run  dựng thử, KHÔNG publish
#
set -euo pipefail

DRY=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    *) echo "Tham số không hợp lệ: $arg (chỉ nhận --dry-run)" >&2; exit 1 ;;
  esac
done

# 1. Đảm bảo dist/olkit-icons đã có
if [ ! -d "dist/olkit-icons" ]; then
  echo "📦 Cần build @edmicro/olkit-icons trước..."
  bash ./build_icons.sh --dry-run
fi

PKG="projects/olkit/package.json"

# 2. Tìm version mới
echo "🔍 Tìm version mới cho @edmicro/olkit..."
node -e "
  const fs = require('fs');
  const { execSync } = require('child_process');
  const p = '$PKG';
  const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
  const parts = pkg.version.split('.');
  let major = parseInt(parts[0] || 0);
  let minor = parseInt(parts[1] || 0);
  let patch = parseInt(parts[2] || 0);

  for (let i = 0; i < 20; i++) {
    patch++;
    const v = \`\${major}.\${minor}.\${patch}\`;
    try {
      execSync(\`npm view @edmicro/olkit@\${v} version\`, { stdio: 'pipe' });
      console.log(\`  ⏩ \${v} đã có trên NPM, thử tiếp...\`);
    } catch {
      pkg.version = v;
      fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
      console.log(\`📦 Phiên bản mới: \${v}\`);
      process.exit(0);
    }
  }
  console.error('✖ Không tìm được version mới sau 20 lần thử');
  process.exit(1);
"

VERSION=$(node -p "require('./$PKG').version")

# 3. Dọn dist cũ
rm -rf dist/olkit

# 4. Build thư viện olkit
echo "🔨 Đang build @edmicro/olkit (version $VERSION)..."
npm run build:lib

# 5. Build CSS
echo "🎨 Đang build CSS..."
npm run build:css

# 6. Copy metadata
echo "📄 Copy metadata..."
[ -f "projects/olkit/README.md" ] && cp "projects/olkit/README.md" "dist/olkit/README.md" || true
[ -f "LICENSE" ] && cp "LICENSE" "dist/olkit/LICENSE" || true

# 7. Publish lên NPM
if [ "$DRY" -eq 1 ]; then
  echo "✔ Build thành công! (--dry-run: Không publish lên NPM)"
else
  echo "🚀 Đang publish @edmicro/olkit v$VERSION lên NPM..."
  cd dist/olkit
  npm publish --access public
  cd - > /dev/null
  echo "🎉 Đã publish thành công @edmicro/olkit v$VERSION!"
fi
