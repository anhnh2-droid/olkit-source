# Build & Publish @edmicro/olkit lên NPM
# Cách dùng:
#   .\build.ps1           - Tự tăng version, build và publish
#   .\build.ps1 -DryRun   - Build thử, không publish

param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

# 1. Đảm bảo dist/olkit-icons đã có (để build olkit không bị thiếu dependency)
if (-not (Test-Path "dist/olkit-icons")) {
    Write-Host "📦 Cần build @edmicro/olkit-icons trước..." -ForegroundColor Yellow
    & .\build_icons.ps1 -DryRun
}

$pkgPath = "projects/olkit/package.json"

# 2. Tìm version mới
Write-Host "🔍 Tìm version mới cho @edmicro/olkit..." -ForegroundColor Cyan
$pkgData = Get-Content $pkgPath -Raw | ConvertFrom-Json
$parts = $pkgData.version.Split('.')
$major = [int]$parts[0]
$minor = [int]$parts[1]
$patch = [int]$parts[2]

$found = $false
for ($i = 0; $i -lt 20; $i++) {
    $patch++
    $newVersion = "$major.$minor.$patch"
    $check = npm view "@edmicro/olkit@$newVersion" version 2>&1 | Out-String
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

# 3. Dọn dist cũ
Write-Host "🧹 Dọn dist/olkit..." -ForegroundColor Cyan
Remove-Item -Path "dist/olkit" -Recurse -Force -ErrorAction SilentlyContinue

# 4. Build thư viện olkit
Write-Host "🔨 Đang build @edmicro/olkit..." -ForegroundColor Cyan
npm run build:lib

if ($LASTEXITCODE -ne 0) {
    Write-Host "✖ Build library thất bại!" -ForegroundColor Red
    exit $LASTEXITCODE
}

# 5. Build CSS
Write-Host "🎨 Đang build CSS..." -ForegroundColor Cyan
npm run build:css

# 6. Copy metadata
Write-Host "📄 Copy metadata..." -ForegroundColor Cyan
if (Test-Path "projects/olkit/README.md") { Copy-Item "projects/olkit/README.md" "dist/olkit/README.md" }
if (Test-Path "LICENSE") { Copy-Item "LICENSE" "dist/olkit/LICENSE" }

# 7. Publish lên NPM
if ($DryRun) {
    Write-Host "✔ Build thành công! (Chế độ DryRun: Không publish lên NPM)" -ForegroundColor Yellow
} else {
    Write-Host "🚀 Đang publish @edmicro/olkit@$newVersion lên NPM..." -ForegroundColor Cyan
    Push-Location "dist/olkit"
    npm publish --access public
    Pop-Location
    Write-Host "🎉 Đã publish thành công @edmicro/olkit@$newVersion!" -ForegroundColor Green
}
