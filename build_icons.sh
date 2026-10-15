#!/usr/bin/env bash
#
# Build & Publish @edmicro/olkit-icons lên NPM
# Cách dùng:
#   ./build_icons.sh            dựng + publish
#   ./build_icons.sh --dry-run  dựng thử, KHÔNG publish
#
set -euo pipefail

DRY=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    *) echo "Tham số không hợp lệ: $arg (chỉ nhận --dry-run)" >&2; exit 1 ;;
  esac
done

PKG="projects/olkit-icons/package.json"

# 1. Tìm version mới
echo "🔍 Tìm version mới cho @edmicro/olkit-icons..."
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
      execSync(\`npm view @edmicro/olkit-icons@\${v} version\`, { stdio: 'pipe' });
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

# 2. Dọn dist cũ
rm -rf dist/olkit-icons

# 3. Build package
echo "🔨 Đang build @edmicro/olkit-icons (version $VERSION)..."
export UV_THREADPOOL_SIZE=128
NODE_OPTIONS="--max-old-space-size=8192" npx ng-packagr -p projects/olkit-icons/ng-package.json

# 4. Copy metadata
echo "📄 Copy metadata..."
[ -f "projects/olkit-icons/README.md" ] && cp "projects/olkit-icons/README.md" "dist/olkit-icons/README.md" || true
[ -f "LICENSE" ] && cp "LICENSE" "dist/olkit-icons/LICENSE" || true
[ -f "projects/olkit-icons/esbuild-plugin.js" ] && cp "projects/olkit-icons/esbuild-plugin.js" "dist/olkit-icons/esbuild-plugin.js" || true
[ -d "projects/olkit-icons/bin" ] && cp -r "projects/olkit-icons/bin" "dist/olkit-icons/bin" || true

# 5. Publish lên NPM
if [ "$DRY" -eq 1 ]; then
  echo "✔ Build thành công! (--dry-run: Không publish lên NPM)"
else
  echo "🚀 Đang publish @edmicro/olkit-icons v$VERSION lên NPM..."
  cd dist/olkit-icons
  npm publish --access public
  cd - > /dev/null
  echo "🎉 Đã publish thành công @edmicro/olkit-icons v$VERSION!"
fi
