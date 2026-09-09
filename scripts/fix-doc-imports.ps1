# ========================================
# SCRIPT: Clean Doc Component Imports
# ========================================
# Loại bỏ internal doc helpers khỏi imports
# để code demo clean và ready-to-copy

param(
    [switch]$DryRun = $false
)

$projectRoot = "d:\EDMICRO\ONLUYEN-V4\olkit-source"
$docsPath = Join-Path $projectRoot "src\app\modules\docs"

Write-Host "`n🔍 CLEANING DOC COMPONENT IMPORTS`n" -ForegroundColor Cyan
Write-Host "=" * 60

$files = Get-ChildItem -Path $docsPath -Recurse -Filter "*-doc.component.ts"
$totalFiles = $files.Count
$fixedFiles = 0
$skippedFiles = 0

foreach ($file in $files) {
    $relativePath = $file.FullName.Replace($projectRoot, "").TrimStart('\')
    
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Track what we're removing
    $removed = @()
    
    # 1. Remove DocExampleComponent import statement
    if ($content -match "import.*DocExampleComponent.*from.*doc-example") {
        $content = $content -replace "import\s*\{[^}]*DocExampleComponent[^}]*\}\s*from\s*['\x22][^'\x22]+doc-example[^'\x22]+['\x22];\s*\n", ""
        $removed += "DocExampleComponent import"
    }
    
    # 2. Remove DocApiTableComponent import statement
    if ($content -match "import.*DocApiTableComponent.*from.*doc-api-table") {
        $content = $content -replace "import\s*\{[^}]*DocApiTableComponent[^}]*\}\s*from\s*[^\n]+;\s*\n", ""
        $removed += "DocApiTableComponent import"
    }
    
    # 3. Remove from imports array - handle multiline
    # Remove DocExampleComponent
    $content = $content -replace ",?\s*DocExampleComponent\s*,?", ""
    # Remove DocApiTableComponent
    $content = $content -replace ",?\s*DocApiTableComponent\s*,?", ""
    # Remove CommonModule (Angular internal, not needed for olkit components)
    $content = $content -replace ",?\s*CommonModule\s*,?", ""
    
    # 4. Clean up imports array formatting
    # Fix multiple commas
    $content = $content -replace ",\s*,", ","
    # Fix comma before closing bracket
    $content = $content -replace ",\s*\]", "]"
    # Fix opening bracket with comma
    $content = $content -replace "\[\s*,", "["
    
    # 5. Remove CommonModule import if no other Angular common imports
    if ($content -notmatch "NgIf|NgFor|NgClass|AsyncPipe|DatePipe") {
        $content = $content -replace "import\s*\{\s*CommonModule\s*\}\s*from\s*['\x22]@angular/common['\x22];\s*\n", ""
        if ($content -match "CommonModule") {
            $removed += "CommonModule import"
        }
    }
    
    if ($content -ne $originalContent) {
        $fixedFiles++
        Write-Host "[$fixedFiles/$totalFiles] 🔧 " -NoNewline -ForegroundColor Yellow
        Write-Host "$relativePath"
        
        if ($removed.Count -gt 0) {
            Write-Host "  Removed: " -NoNewline -ForegroundColor Gray
            Write-Host ($removed -join ", ") -ForegroundColor DarkGray
        }
        
        if (-not $DryRun) {
            Set-Content -Path $file.FullName -Value $content -NoNewline
        }
    } else {
        $skippedFiles++
        Write-Host "[$fixedFiles/$totalFiles] ✅ " -NoNewline -ForegroundColor Green
        Write-Host "$relativePath (already clean)"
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

Write-Host "Files already clean : " -NoNewline
Write-Host $skippedFiles -ForegroundColor Green

if ($fixedFiles -gt 0) {
    Write-Host "`n✅ Success! Doc component imports are now clean." -ForegroundColor Green
    Write-Host "   Users can safely copy-paste the demo code." -ForegroundColor Gray
    
    if (-not $DryRun) {
        Write-Host "`n💡 Next step: Run 'npm run dev' to verify build succeeds." -ForegroundColor Cyan
    } else {
        Write-Host "`n💡 Run without -DryRun to apply changes." -ForegroundColor Cyan
    }
} else {
    Write-Host "`n✅ All files are already clean!" -ForegroundColor Green
}

Write-Host ""
