# ========================================
# SCRIPT: Fix Missing Commas in Imports
# ========================================
# Sửa lỗi thiếu dấu phẩy sau khi remove doc helpers

param(
    [switch]$DryRun = $false
)

$projectRoot = "d:\EDMICRO\ONLUYEN-V4\olkit-source"
$docsPath = Join-Path $projectRoot "src\app\modules\docs"

Write-Host "`n🔍 FIXING MISSING COMMAS IN IMPORTS`n" -ForegroundColor Cyan
Write-Host "=" * 60

$files = Get-ChildItem -Path $docsPath -Recurse -Filter "*-doc.component.ts"
$totalFiles = $files.Count
$fixedFiles = 0

foreach ($file in $files) {
    $relativePath = $file.FullName.Replace($projectRoot, "").TrimStart('\')
    
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Fix pattern: ComponentName\n    ComponentName
    # Should be: ComponentName,\n    ComponentName
    $content = $content -replace '(Component)(\s*\r?\n\s+)([A-Z])', '$1,$2$3'
    
    # Fix pattern: }\n    ComponentName  (after removing from import {})
    $content = $content -replace '(\})(\s*\r?\n\s+)(from)', '$1$2$3'
    
    # Fix double spaces after comma removal
    $content = $content -replace '\s{2,}', ' '
    
    # Fix: imports: [  (double space after bracket)
    $content = $content -replace 'imports:\s*\[\s+', 'imports: ['
    
    if ($content -ne $originalContent) {
        $fixedFiles++
        Write-Host "[$fixedFiles/$totalFiles] 🔧 " -NoNewline -ForegroundColor Yellow
        Write-Host "$relativePath"
        
        if (-not $DryRun) {
            Set-Content -Path $file.FullName -Value $content -NoNewline
        }
    }
}

Write-Host "`n" + ("=" * 60)
Write-Host "`n📊 SUMMARY`n" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files were modified`n" -ForegroundColor Yellow
}

Write-Host "Total files scanned : " -NoNewline
Write-Host $totalFiles -ForegroundColor White

Write-Host "Files fixed         : " -NoNewline
Write-Host $fixedFiles -ForegroundColor Yellow

if ($fixedFiles -gt 0) {
    Write-Host "`n✅ Success! Missing commas fixed." -ForegroundColor Green
    
    if (-not $DryRun) {
        Write-Host "`n💡 Next step: Run 'npm run dev' to verify build." -ForegroundColor Cyan
    } else {
        Write-Host "`n💡 Run without -DryRun to apply changes." -ForegroundColor Cyan
    }
} else {
    Write-Host "`n✅ No issues found!" -ForegroundColor Green
}

Write-Host ""
