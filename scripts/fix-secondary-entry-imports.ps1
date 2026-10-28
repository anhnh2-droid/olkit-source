# Script để fix relative imports trong secondary entry points thành package imports

$projectsPath = "d:\EDMICRO\ONLUYEN-V4\olkit-source\projects\olkit"

# Tìm tất cả file TypeScript trong projects/olkit (excluding core, src/lib, và spec files)
$files = Get-ChildItem -Path $projectsPath -Filter "*.ts" -Recurse | 
    Where-Object { 
        $_.FullName -notmatch '\\core\\' -and 
        $_.FullName -notmatch '\\src\\lib\\' -and
        $_.FullName -notmatch '\.spec\.ts$'
    }

Write-Host "Tim thay $($files.Count) file trong secondary entry points..."

$updatedCount = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Pattern: from '../component-name/file.component' hoặc from '../component-name'
    # Thay thế thành: from '@edmicro/olkit/component-name'
    
    # Pattern 1: from '../xxx/yyy.component' -> from '@edmicro/olkit/xxx'
    $content = $content -replace "from\s+['\`"]\.\./([\w-]+)/[\w\-\.]+['\`"]", "from '@edmicro/olkit/`$1'"
    
    # Pattern 2: from '../xxx' -> from '@edmicro/olkit/xxx'
    $content = $content -replace "from\s+['\`"]\.\./([\w-]+)['\`"]", "from '@edmicro/olkit/`$1'"
    
    # Pattern 3: from '../forms/xxx/yyy' -> from '@edmicro/olkit/forms-xxx'
    $content = $content -replace "from\s+['\`"]\.\./(forms)/([\w-]+)/[\w\-\.]+['\`"]", "from '@edmicro/olkit/`$1-`$2'"
    $content = $content -replace "from\s+['\`"]\.\./(forms)/([\w-]+)['\`"]", "from '@edmicro/olkit/`$1-`$2'"
    
    # Pattern 4: from '../shared/...' hoặc '../../shared/...' -> from '@edmicro/olkit/core'
    $content = $content -replace "from\s+['\`"]\.\./?\.\./(shared)/[\w\-\.\/]+['\`"]", "from '@edmicro/olkit/core'"
    $content = $content -replace "from\s+['\`"]\.\./(shared)/[\w\-\.\/]+['\`"]", "from '@edmicro/olkit/core'"
    $content = $content -replace "from\s+['\`"]\.\./?\.\./(shared)['\`"]", "from '@edmicro/olkit/core'"
    $content = $content -replace "from\s+['\`"]\.\./(shared)['\`"]", "from '@edmicro/olkit/core'"
    
    # Save if changed
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "  [FIXED] $($file.Name)"
        $updatedCount++
    }
}

Write-Host "`n[DONE] Da cap nhat $updatedCount file."
