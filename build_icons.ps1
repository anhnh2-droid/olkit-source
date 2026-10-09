# Build và publish @edmicro/olkit-icons lên NPM (PowerShell)
#
#   .\build_icons.ps1            build + publish
#   .\build_icons.ps1 -DryRun    build và kiểm tra, KHÔNG publish
#
param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$PKG = "projects/olkit-icons/package.json"

# ── 0. Tìm version mới ───────────────────────────────────────────────
Write-Host "🔍 Tìm version mới cho @edmicro/olkit-icons..." -ForegroundColor Cyan

$pkg = Get-Content $PKG -Raw | ConvertFrom-Json
$parts = $pkg.version.Split('.')
$major = [int]$parts[0]
$minor = [int]$parts[1]
$patch = [int]$parts[2]

$attempts = 0
$MAX_ATTEMPTS = 10
$found = $false

while ($attempts -lt $MAX_ATTEMPTS) {
    $patch++
    $newVersion = "$major.$minor.$patch"
    
    try {
        $null = npm view "@edmicro/olkit-icons@$newVersion" version 2>&1
        Write-Host "  ⏩ @edmicro/olkit-icons@$newVersion đã có, thử tiếp..." -ForegroundColor Yellow
        $attempts++
    } catch {
        # Version chưa tồn tại - dùng cái này!
        $pkg.version = $newVersion
        $pkg | ConvertTo-Json -Depth 100 | Set-Content $PKG
        Write-Host "📦 Sẽ publish: @edmicro/olkit-icons@$newVersion" -ForegroundColor Green
        $found = $true
        break
    }
}

if (-not $found) {
    Write-Host "✖ Không tìm được version khả dụng sau $MAX_ATTEMPTS lần thử" -ForegroundColor Red
    exit 1
}

$VERSION = (Get-Content $PKG -Raw | ConvertFrom-Json).version

# ── 2. Dọn bản dựng cũ ───────────────────────────────────────────────
Write-Host "🧹 Dọn dist/olkit-icons..." -ForegroundColor Cyan
Remove-Item -Path "dist/olkit-icons" -Recurse -Force -ErrorAction SilentlyContinue

# ── 3. Build với UV_THREADPOOL_SIZE cao ──────────────────────────────
Write-Host "🔨 Build @edmicro/olkit-icons (có thể mất 2-3 phút do 13,915 icons)..." -ForegroundColor Cyan
Write-Host "   Tăng UV_THREADPOOL_SIZE=128 để tránh EMFILE..." -ForegroundColor Gray

$env:UV_THREADPOOL_SIZE = "128"
npx --no-install ng-packagr -p projects/olkit-icons/ng-package.json

if ($LASTEXITCODE -ne 0) {
    Write-Host "✖ Build thất bại" -ForegroundColor Red
    exit $LASTEXITCODE
}

# ── 4. Kèm README và giấy phép ───────────────────────────────────────
Write-Host "📄 Copy metadata files..." -ForegroundColor Cyan
if (Test-Path "projects/olkit-icons/README.md") {
    Copy-Item "projects/olkit-icons/README.md" "dist/olkit-icons/README.md"
} else {
    Write-Host "⚠ Chưa có README cho olkit-icons" -ForegroundColor Yellow
}
Copy-Item "LICENSE" "dist/olkit-icons/LICENSE"
Copy-Item "THIRD-PARTY-NOTICES" "dist/olkit-icons/THIRD-PARTY-NOTICES"
Copy-Item "LICENSES" "dist/olkit-icons/LICENSES" -Recurse

# ── 5. version.txt ───────────────────────────────────────────────────
$buildTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
@"
Version: $VERSION
Build Time: $buildTime
Total Icons: 13,915
"@ | Set-Content "dist/olkit-icons/version.txt"

# ── 6. Kiểm gói TRƯỚC khi publish ────────────────────────────────────
Write-Host "🔍 Kiểm tra gói..." -ForegroundColor Cyan
$missing = $false

$requiredFiles = @("README.md", "LICENSE", "THIRD-PARTY-NOTICES", "version.txt", "fesm2022", "package.json")
foreach ($file in $requiredFiles) {
    if (-not (Test-Path "dist/olkit-icons/$file")) {
        Write-Host "✖ Gói thiếu: $file" -ForegroundColor Red
        $missing = $true
    }
}

$collections = @("lucide", "solar", "mynaui", "olkit")
foreach ($collection in $collections) {
    if (-not (Test-Path "dist/olkit-icons/icons/$collection")) {
        Write-Host "✖ Gói thiếu collection: icons/$collection" -ForegroundColor Red
        $missing = $true
    }
}

$distPkg = Get-Content "dist/olkit-icons/package.json" -Raw | ConvertFrom-Json
$DTS = if ($distPkg.typings) { $distPkg.typings } elseif ($distPkg.types) { $distPkg.types } else { "" }
if (-not $DTS) {
    Write-Host "✖ package.json của gói không khai typings/types" -ForegroundColor Red
    $missing = $true
} elseif (-not (Test-Path "dist/olkit-icons/$DTS")) {
    Write-Host "✖ Gói thiếu file kiểu: $DTS" -ForegroundColor Red
    $missing = $true
}

if ($missing) {
    Write-Host "Dừng, không publish gói thiếu file." -ForegroundColor Red
    exit 1
}

$DIST_VER = $distPkg.version
if ($DIST_VER -ne $VERSION) {
    Write-Host "✖ Lệch phiên bản: nguồn $VERSION, gói $DIST_VER" -ForegroundColor Red
    exit 1
}

Write-Host "✔ Gói đủ file · phiên bản $VERSION" -ForegroundColor Green

# ── 7. Publish ───────────────────────────────────────────────────────
if ($DryRun) {
    Write-Host "— dry-run: KHÔNG publish. Xem nội dung gói:" -ForegroundColor Yellow
    Push-Location "dist/olkit-icons"
    npm pack --dry-run 2>&1 | Select-Object -Last 25
    Pop-Location
    exit 0
}

Write-Host "🚀 Publish @edmicro/olkit-icons v$VERSION lên NPM..." -ForegroundColor Cyan
Push-Location "dist/olkit-icons"
npm publish --access public
Pop-Location

Write-Host "🎉 Xong: @edmicro/olkit-icons v$VERSION đã lên NPM." -ForegroundColor Green
