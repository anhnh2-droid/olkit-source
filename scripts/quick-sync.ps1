# Quick sync script - đồng bộ CẢ HAI packages vào test-olkit
# Usage: .\scripts\quick-sync.ps1

$source = "d:\EDMICRO\ONLUYEN-V4\olkit-source"
$target = "D:\EDMICRO\ONLUYEN-V4\test-olkit"

Write-Host "🔄 Đồng bộ @edmicro/olkit + @edmicro/olkit-icons..." -ForegroundColor Cyan

# 1. Build cả hai libraries
Write-Host "`n1️⃣ Build libraries..." -ForegroundColor Yellow
Set-Location $source

Write-Host "   Building @edmicro/olkit..." -ForegroundColor Gray
npm run build:lib | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "   ❌ Build olkit thất bại!" -ForegroundColor Red
  exit 1
}

Write-Host "   Building @edmicro/olkit-icons..." -ForegroundColor Gray
ng build olkit-icons | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "   ❌ Build olkit-icons thất bại!" -ForegroundColor Red
  exit 1
}

Write-Host "   ✅ Build hoàn tất" -ForegroundColor Green

# 2. Xóa cache trong test-olkit
Write-Host "`n2️⃣ Xóa cache..." -ForegroundColor Yellow
$caches = @(
  "$target\.angular\cache",
  "$target\node_modules\.cache",
  "$target\node_modules\.vite"
)
foreach ($c in $caches) {
  if (Test-Path $c) {
    Remove-Item -Recurse -Force $c -ErrorAction SilentlyContinue
    Write-Host "   ✅ Đã xóa $(Split-Path $c -Leaf)" -ForegroundColor Green
  }
}

# 3. Sync @edmicro/olkit
Write-Host "`n3️⃣ Sync @edmicro/olkit..." -ForegroundColor Yellow
$olkitTarget = "$target\node_modules\@edmicro\olkit"
if (Test-Path $olkitTarget) {
  Remove-Item -Recurse -Force $olkitTarget
}
Copy-Item -Recurse -Force "$source\dist\olkit" $olkitTarget
$pkg1 = Get-Content "$olkitTarget\package.json" | ConvertFrom-Json
Write-Host "   ✅ @edmicro/olkit@$($pkg1.version)" -ForegroundColor Green

# 4. Sync @edmicro/olkit-icons
Write-Host "`n4️⃣ Sync @edmicro/olkit-icons..." -ForegroundColor Yellow
$iconsTarget = "$target\node_modules\@edmicro\olkit-icons"
if (Test-Path $iconsTarget) {
  Remove-Item -Recurse -Force $iconsTarget
}
Copy-Item -Recurse -Force "$source\dist\olkit-icons" $iconsTarget
$pkg2 = Get-Content "$iconsTarget\package.json" | ConvertFrom-Json
Write-Host "   ✅ @edmicro/olkit-icons@$($pkg2.version)" -ForegroundColor Green

Write-Host "`n✨ Hoàn tất! Bây giờ restart dev server:" -ForegroundColor Green
Write-Host "   cd $target" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray
