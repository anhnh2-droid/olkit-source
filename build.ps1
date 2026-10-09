# Build @edmicro/olkit package
# Usage:
#   .\build.ps1           - Build và publish với version mới
#   .\build.ps1 -DryRun   - Build và kiểm tra, không publish

param(
    [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"

Write-Host "🔧 Chuẩn bị build @edmicro/olkit..." -ForegroundColor Cyan

# 1. Build olkit-icons trước (nếu chưa build)
if (-not (Test-Path "dist/olkit-icons")) {
    Write-Host "📦 Build @edmicro/olkit-icons trước..." -ForegroundColor Yellow
    & .\build_icons.ps1 -DryRun
}

# 2. Tạo junction link để ng-packagr tìm thấy peer dependency
Write-Host "🔗 Tạo junction link..." -ForegroundColor Cyan
$targetPath = (Resolve-Path "dist/olkit-icons").Path
if (-not (Test-Path "node_modules/@edmicro")) {
    New-Item -ItemType Directory -Path "node_modules/@edmicro" -Force | Out-Null
}
if (Test-Path "node_modules/@edmicro/olkit-icons") {
    Remove-Item "node_modules/@edmicro/olkit-icons" -Force -Recurse -ErrorAction SilentlyContinue
}
New-Item -ItemType Junction -Path "node_modules/@edmicro/olkit-icons" -Target $targetPath | Out-Null
Write-Host "  ✓ Junction: node_modules/@edmicro/olkit-icons -> $targetPath" -ForegroundColor Green

# 3. Tự động tăng version
$PKG = "projects/olkit/package.json"
Write-Host "🔍 Tìm version mới..." -ForegroundColor Cyan

$pkg = Get-Content $PKG | ConvertFrom-Json
$parts = $pkg.version.Split('.')
$major = [int]$parts[0]
$minor = [int]$parts[1]
$patch = [int]$parts[2]

$found = $false
$maxAttempts = 20
$attempts = 0

while ((-not $found) -and ($attempts -lt $maxAttempts)) {
    $patch++
    $newVersion = "$major.$minor.$patch"
    
    try {
        $null = npm view "@edmicro/olkit@$newVersion" version 2>$null
        Write-Host "  ⏩ @edmicro/olkit@$newVersion đã có, thử tiếp..." -ForegroundColor Gray
        $attempts++
    } catch {
        # Version chưa tồn tại
        $pkg.version = $newVersion
        $pkg | ConvertTo-Json -Depth 100 | Set-Content $PKG
        Write-Host "📦 Sẽ build: @edmicro/olkit@$newVersion" -ForegroundColor Green
        $found = $true
    }
}

if (-not $found) {
    Write-Host "✖ Không tìm được version khả dụng sau $maxAttempts lần thử" -ForegroundColor Red
    exit 1
}

$VERSION = $newVersion

# 4. Dọn bản build cũ
Write-Host "🧹 Dọn dist/olkit..." -ForegroundColor Cyan
Remove-Item -Path "dist/olkit" -Recurse -Force -ErrorAction SilentlyContinue

# 5. Tạm thời sửa tsconfig để resolve @edmicro/olkit-icons từ node_modules
Write-Host "🔧 Cấu hình tsconfig cho build..." -ForegroundColor Cyan
$tsconfig = Get-Content "projects/olkit/tsconfig.lib.json" -Raw
$tsconfigBackup = $tsconfig
$tsconfig = $tsconfig -replace '"extends": "../../tsconfig.json"', '"extends": "../../tsconfig.json",
  "compilerOptions": {
    "paths": {}
  }'
$tsconfig | Set-Content "projects/olkit/tsconfig.lib.json"

# Build thư viện với ng-packagr
Write-Host "🔨 Build library..." -ForegroundColor Cyan
npx ng-packagr -p projects/olkit/ng-package.json

# Khôi phục tsconfig
$tsconfigBackup | Set-Content "projects/olkit/tsconfig.lib.json"

if ($LASTEXITCODE -ne 0) {
    Write-Host "✖ Build thất bại" -ForegroundColor Red
    exit 1
}

# 6. Build CSS
Write-Host "🎨 Build CSS..." -ForegroundColor Cyan
npx "@tailwindcss/cli" -i src/styles.css -o dist/olkit/olkit.css --minify

# 7. Copy README và LICENSE
Write-Host "📄 Copy metadata files..." -ForegroundColor Cyan
Copy-Item "projects/olkit/README.md" "dist/olkit/README.md"
Copy-Item "LICENSE" "dist/olkit/LICENSE"
Copy-Item "THIRD-PARTY-NOTICES" "dist/olkit/THIRD-PARTY-NOTICES"
Copy-Item "LICENSES" "dist/olkit/LICENSES" -Recurse

# 8. Tạo version.txt
$buildTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
@"
Version: $VERSION
Build Time: $buildTime
"@ | Out-File -FilePath "dist/olkit/version.txt" -Encoding utf8

# 9. Kiểm tra gói
Write-Host "🔍 Kiểm tra gói..." -ForegroundColor Cyan
$missing = @()
$requiredFiles = @(
    "olkit.css", "README.md", "LICENSE", "THIRD-PARTY-NOTICES", "version.txt",
    "styles/primitives.css", "styles/layout.css", "styles/tokens.css",
    "styles/theme.css", "styles/isolation.css", "styles/patterns.css",
    "styles/patterns/lines.svg", "styles/patterns/technology.svg",
    "fesm2022", "package.json"
)

foreach ($file in $requiredFiles) {
    if (-not (Test-Path "dist/olkit/$file")) {
        $missing += $file
    }
}

if ($missing.Count -gt 0) {
    Write-Host "✖ Gói thiếu files:" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "✔ Gói đầy đủ · version $VERSION" -ForegroundColor Green

# 10. Publish hoặc dry-run
if ($DryRun) {
    Write-Host "— dry-run: KHÔNG publish. Xem nội dung gói:" -ForegroundColor Yellow
    Push-Location "dist/olkit"
    npm pack --dry-run
    Pop-Location
    exit 0
}

Write-Host "🚀 Publish @edmicro/olkit v$VERSION lên NPM..." -ForegroundColor Cyan
Push-Location "dist/olkit"
npm publish --access public
Pop-Location

Write-Host "🎉 Xong: @edmicro/olkit v$VERSION đã lên NPM." -ForegroundColor Green
