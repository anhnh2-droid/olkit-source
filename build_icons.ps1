# Build & Publish @edmicro/olkit-icons lên NPM
# Cách dùng:
#   .\build_icons.ps1           - Tự tăng version, build và publish
#   .\build_icons.ps1 -DryRun   - Build thử, không publish

param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$pkgPath = "projects/olkit-icons/package.json"

# 1. Tìm version mới
Write-Host "🔍 Tìm version mới cho @edmicro/olkit-icons..." -ForegroundColor Cyan
$pkgData = Get-Content $pkgPath -Raw | ConvertFrom-Json
$parts = $pkgData.version.Split('.')
$major = [int]$parts[0]
$minor = [int]$parts[1]
$patch = [int]$parts[2]

$found = $false
for ($i = 0; $i -lt 20; $i++) {
    $patch++
    $newVersion = "$major.$minor.$patch"
    $check = npm view "@edmicro/olkit-icons@$newVersion" version 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0 -or $check.Trim() -eq "") {
        $pkgData.version = $newVersion
        $pkgData | ConvertTo-Json -Depth 100 | Out-File -FilePath $pkgPath -Encoding utf8 -NoNewline
        Write-Host "📦 Phiên bản mới: $newVersion" -ForegroundColor Green
        $found = $true
        break
    }
    Write-Host "  ⏩ $newVersion đã tồn tại trên NPM, thử tiếp..." -ForegroundColor Gray
}

if (-not $found) {
    Write-Host "✖ Không tìm được version mới!" -ForegroundColor Red
    exit 1
}

# 2. Dọn dist cũ
Write-Host "🧹 Dọn dist/olkit-icons..." -ForegroundColor Cyan
Remove-Item -Path "dist/olkit-icons" -Recurse -Force -ErrorAction SilentlyContinue

# 3. Build package
Write-Host "🔨 Đang build @edmicro/olkit-icons..." -ForegroundColor Cyan
$env:UV_THREADPOOL_SIZE = "128"
$env:NODE_OPTIONS = "--max-old-space-size=8192"
npx ng-packagr -p projects/olkit-icons/ng-package.json

if ($LASTEXITCODE -ne 0) {
    Write-Host "✖ Build thất bại!" -ForegroundColor Red
    exit $LASTEXITCODE
}

# 4. Copy các file đi kèm
Write-Host "📄 Copy metadata..." -ForegroundColor Cyan
if (Test-Path "projects/olkit-icons/README.md") { Copy-Item "projects/olkit-icons/README.md" "dist/olkit-icons/README.md" }
if (Test-Path "LICENSE") { Copy-Item "LICENSE" "dist/olkit-icons/LICENSE" }
if (Test-Path "projects/olkit-icons/esbuild-plugin.js") { Copy-Item "projects/olkit-icons/esbuild-plugin.js" "dist/olkit-icons/esbuild-plugin.js" }
if (Test-Path "projects/olkit-icons/bin") { Copy-Item "projects/olkit-icons/bin" "dist/olkit-icons/bin" -Recurse }

# 5. Publish lên NPM
if ($DryRun) {
    Write-Host "✔ Build thành công! (Chế độ DryRun: Không publish lên NPM)" -ForegroundColor Yellow
} else {
    Write-Host "🚀 Đang publish @edmicro/olkit-icons@$newVersion lên NPM..." -ForegroundColor Cyan
    Push-Location "dist/olkit-icons"
    npm publish --access public
    Pop-Location
    Write-Host "🎉 Đã publish thành công @edmicro/olkit-icons@$newVersion!" -ForegroundColor Green
}
