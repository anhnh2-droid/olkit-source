# ========================================
# SCRIPT: Remove Doc HTML Wrappers
# ========================================
# Xóa <app-doc-example> và <app-doc-api-table> khỏi HTML templates

param(
    [switch]$DryRun = $false
)

$projectRoot = "d:\EDMICRO\ONLUYEN-V4\olkit-source"
$docsPath = Join-Path $projectRoot "src\app\modules\docs"

Write-Host "`n🔍 REMOVING DOC HTML WRAPPERS`n" -ForegroundColor Cyan
Write-Host "=" * 60

$files = Get-ChildItem -Path $docsPath -Recurse -Filter "*-doc.component.html"
$totalFiles = $files.Count
$fixedFiles = 0
$totalRemoved = 0

foreach ($file in $files) {
    $relativePath = $file.FullName.Replace($projectRoot, "").TrimStart('\')
    
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Count before
    $beforeExamples = ([regex]::Matches($content, "app-doc-example")).Count
    $beforeTables = ([regex]::Matches($content, "app-doc-api-table")).Count
    
    # 1. Remove <app-doc-example> wrappers (keep inner content)
    # Pattern: <app-doc-example ...>CONTENT</app-doc-example>
    $content = $content -replace '(?s)<app-doc-example[^>]*>(.*?)</app-doc-example>', '$1'
    
    # 2. Remove self-closing <app-doc-api-table /> (completely remove)
    $content = $content -replace '<app-doc-api-table[^>]*/>\s*', ''
    
    # Count after
    $afterExamples = ([regex]::Matches($content, "app-doc-example")).Count
    $afterTables = ([regex]::Matches($content, "app-doc-api-table")).Count
    
    $removedExamples = $beforeExamples - $afterExamples
    $removedTables = $beforeTables - $afterTables
    $totalRemovedInFile = $removedExamples + $removedTables
    
    if ($content -ne $originalContent) {
        $fixedFiles++
        $totalRemoved += $totalRemovedInFile
        
        Write-Host "[$fixedFiles/$totalFiles] 🔧 " -NoNewline -ForegroundColor Yellow
        Write-Host "$relativePath"
        Write-Host "  Removed: " -NoNewline -ForegroundColor Gray
        Write-Host "$removedExamples wrappers, $removedTables tables" -ForegroundColor DarkGray
        
        if (-not $DryRun) {
            Set-Content -Path $file.FullName -Value $content -NoNewline
        }
    } else {
        Write-Host "[$fixedFiles/$totalFiles] ✅ " -NoNewline -ForegroundColor Green
        Write-Host "$relativePath (already clean)"
    }
}

Write-Host "`n" + ("=" * 60)
Write-Host "`n📊 SUMMARY`n" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files were modified`n" -ForegroundColor Yellow
}

Write-Host "Total files scanned     : " -NoNewline
Write-Host $totalFiles -ForegroundColor White

Write-Host "Files fixed             : " -NoNewline
Write-Host $fixedFiles -ForegroundColor Yellow

Write-Host "Total wrappers removed  : " -NoNewline
Write-Host $totalRemoved -ForegroundColor Red

if ($fixedFiles -gt 0) {
    Write-Host "`n✅ Success! HTML templates are now clean." -ForegroundColor Green
    Write-Host "   Demo code is ready-to-copy without wrappers." -ForegroundColor Gray
    
    if (-not $DryRun) {
        Write-Host "`n💡 Next step: Run 'npm run dev' to verify build." -ForegroundColor Cyan
    } else {
        Write-Host "`n💡 Run without -DryRun to apply changes." -ForegroundColor Cyan
    }
} else {
    Write-Host "`n✅ All files are already clean!" -ForegroundColor Green
}

Write-Host ""
