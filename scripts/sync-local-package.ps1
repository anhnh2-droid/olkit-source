# Script đồng bộ local package vào project consumer
# Sử dụng: .\scripts\sync-local-package.ps1 -TargetProject "D:\path\to\consumer-project"

param(
    [Parameter(Mandatory=$true)]
    [string]$TargetProject
)

$LibraryDist = "d:\EDMICRO\ONLUYEN-V4\olkit-source\dist\olkit"
$TargetNodeModules = Join-Path $TargetProject "node_modules\@edmicro\olkit"

Write-Host "🔄 Đồng bộ local package..." -ForegroundColor Cyan

# 1. Xóa cache Angular
Write-Host "`n1️⃣ Xóa Angular cache..." -ForegroundColor Yellow
$AngularCache = Join-Path $TargetProject ".angular\cache"
if (Test-Path $AngularCache) {
    Remove-Item -Recurse -Force $AngularCache
    Write-Host "   ✅ Đã xóa .angular/cache" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  Không tìm thấy .angular/cache" -ForegroundColor Gray
}

# 2. Xóa node_modules/@edmicro/olkit cũ
Write-Host "`n2️⃣ Xóa package cũ trong node_modules..." -ForegroundColor Yellow
if (Test-Path $TargetNodeModules) {
    Remove-Item -Recurse -Force $TargetNodeModules
    Write-Host "   ✅ Đã xóa $TargetNodeModules" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  Package chưa được cài đặt" -ForegroundColor Gray
}

# 3. Copy package mới
Write-Host "`n3️⃣ Copy package mới..." -ForegroundColor Yellow
if (Test-Path $LibraryDist) {
    # Tạo thư mục cha nếu chưa có
    $EdmicroDir = Join-Path $TargetProject "node_modules\@edmicro"
    if (-not (Test-Path $EdmicroDir)) {
        New-Item -ItemType Directory -Force -Path $EdmicroDir | Out-Null
    }
    
    Copy-Item -Recurse -Force $LibraryDist $TargetNodeModules
    Write-Host "   ✅ Đã copy từ $LibraryDist" -ForegroundColor Green
} else {
    Write-Host "   ❌ Không tìm thấy $LibraryDist" -ForegroundColor Red
    Write-Host "   💡 Chạy 'npm run build:lib' trước" -ForegroundColor Yellow
    exit 1
}

# 4. Kiểm tra package.json
Write-Host "`n4️⃣ Kiểm tra package.json..." -ForegroundColor Yellow
$PackageJson = Join-Path $TargetNodeModules "package.json"
if (Test-Path $PackageJson) {
    $pkg = Get-Content $PackageJson | ConvertFrom-Json
    Write-Host "   ✅ Package: $($pkg.name)@$($pkg.version)" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Không tìm thấy package.json" -ForegroundColor Red
}

Write-Host "`n✨ Hoàn tất! Bây giờ restart dev server của project consumer." -ForegroundColor Green
Write-Host "   cd $TargetProject" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray
