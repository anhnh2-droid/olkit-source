#!/bin/bash

set -e

echo "🔨 Building documentation..."
npm run build

DEPLOY_DIR="../olkit-deploy"
DIST_DIR="dist/olkit-source/browser"
DATETIME="$(date +%Y-%m-%d %H:%M:%S)"

if [ ! -d "$DEPLOY_DIR" ]; then
  echo "📁 Cloning deploy repository..."
  git clone https://gitlab.edmicro.io/onluyenpub/olkit-deploy "$DEPLOY_DIR"
fi

echo "🧹 Cleaning deploy directory..."
cd "$DEPLOY_DIR"
git pull origin master

# Xóa thư mục dist cũ và các file build cũ ở ngoài
rm -rf dist
find . -maxdepth 1 -type f \( -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.ico" -o -name "*.txt" ! -name "version.txt" \) -delete
find . -maxdepth 1 -type d ! -name "." ! -name ".." ! -name ".git" ! -name ".circleci" -delete

echo "📦 Copying build files..."
mkdir -p dist
cp -r "$OLDPWD/$DIST_DIR"/* dist/

echo $DATETIME > version.txt

echo "📝 Committing changes..."
git add .
git commit -m "docs: deploy $(date +'%Y-%m-%d %H:%M:%S')" || echo "No changes to commit"

echo "🚀 Pushing to GitLab..."
git push origin master

echo "✅ Deploy completed successfully!"
