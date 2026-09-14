#!/usr/bin/env bash
set -e

# 0. Auto-increment patch version in projects/olkit/package.json (e.g. 1.0.1 -> 1.0.2)
node -e "
const fs = require('fs');
const p = './projects/olkit/package.json';
const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
const parts = pkg.version.split('.');
parts[2] = parseInt(parts[2] || 0) + 1;
pkg.version = parts.join('.');
fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
console.log('📦 Auto-bumped version to: ' + pkg.version);
"

# 1. Clean old build & sync components (if src/app/components exists)
rm -rf dist/olkit
mkdir -p projects/olkit/src/lib
if [ -d "src/app/components" ]; then
  cp -r src/app/components/* projects/olkit/src/lib/
fi

# 2. Build Angular library (partial compilation mode for NPM)
ng build olkit

# 3. Compile standalone CSS
npx @tailwindcss/cli -i src/styles.css -o dist/olkit/olkit.css --minify

# 4. Copy README and License files
cp projects/olkit/README.md dist/olkit/README.md
cp LICENSE dist/olkit/LICENSE
cp THIRD-PARTY-NOTICES dist/olkit/THIRD-PARTY-NOTICES
cp -r LICENSES dist/olkit/LICENSES

# 5. Generate version.txt
VERSION=$(node -p "require('./projects/olkit/package.json').version")
BUILD_TIME=$(date +'%Y-%m-%d %H:%M:%S')
echo "Version: $VERSION" > dist/olkit/version.txt
echo "Build Time: $BUILD_TIME" >> dist/olkit/version.txt

# 6. Publish to NPM
echo "🚀 Publishing @edmicro/olkit v$VERSION to NPM Registry..."
cd dist/olkit
npm publish --access public
cd - > /dev/null

echo "🎉 Successfully built and published @edmicro/olkit v$VERSION to NPM!"
