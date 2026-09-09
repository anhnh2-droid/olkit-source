<#
.SYNOPSIS
    Auto-fix hardcoded CSS values với Design Tokens

.DESCRIPTION
    Replace tất cả hardcoded px values với Tailwind design tokens chuẩn

.EXAMPLE
    .\scripts\fix-hardcoded-values.ps1
    .\scripts\fix-hardcoded-values.ps1 -DryRun
#>

param(
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  AUTO-FIX HARDCODED CSS VALUES" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  Mode: $(if ($DryRun) { 'DRY RUN (Preview Only)' } else { 'LIVE FIX' })" -ForegroundColor $(if ($DryRun) { 'Yellow' } else { 'Green' })
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

# Mapping hardcoded values to design tokens
$replacements = @(
    # Font sizes
    @{ Pattern = 'text-\[8px\]';   Replacement = 'text-3xs';   Description = 'Font 8px → text-3xs (10px)' }
    @{ Pattern = 'text-\[9px\]';   Replacement = 'text-3xs';   Description = 'Font 9px → text-3xs (10px)' }
    @{ Pattern = 'text-\[10px\]';  Replacement = 'text-2xs';   Description = 'Font 10px → text-2xs' }
    @{ Pattern = 'text-\[11px\]';  Replacement = 'text-xs';    Description = 'Font 11px → text-xs (12px)' }
    @{ Pattern = 'text-\[12px\]';  Replacement = 'text-xs';    Description = 'Font 12px → text-xs' }
    @{ Pattern = 'text-\[14px\]';  Replacement = 'text-sm';    Description = 'Font 14px → text-sm' }
    @{ Pattern = 'text-\[16px\]';  Replacement = 'text-base';  Description = 'Font 16px → text-base' }
    
    # Widths
    @{ Pattern = 'w-\[350px\]';    Replacement = 'w-87.5';     Description = 'Width 350px → w-87.5 (350/4)' }
    @{ Pattern = 'w-\[300px\]';    Replacement = 'w-75';       Description = 'Width 300px → w-75' }
    @{ Pattern = 'w-\[250px\]';    Replacement = 'w-62.5';     Description = 'Width 250px → w-62.5' }
    @{ Pattern = 'w-\[200px\]';    Replacement = 'w-50';       Description = 'Width 200px → w-50' }
    
    # Heights
    @{ Pattern = 'h-\[350px\]';    Replacement = 'h-87.5';     Description = 'Height 350px → h-87.5' }
    @{ Pattern = 'h-\[300px\]';    Replacement = 'h-75';       Description = 'Height 300px → h-75' }
    @{ Pattern = 'h-\[250px\]';    Replacement = 'h-62.5';     Description = 'Height 250px → h-62.5' }
    @{ Pattern = 'h-\[200px\]';    Replacement = 'h-50';       Description = 'Height 200px → h-50' }
    
    # Gaps
    @{ Pattern = 'gap-\[6px\]';    Replacement = 'gap-1.5';    Description = 'Gap 6px → gap-1.5' }
    @{ Pattern = 'gap-\[8px\]';    Replacement = 'gap-2';      Description = 'Gap 8px → gap-2' }
    @{ Pattern = 'gap-\[12px\]';   Replacement = 'gap-3';      Description = 'Gap 12px → gap-3' }
    
    # Padding/Margin
    @{ Pattern = 'p-\[6px\]';      Replacement = 'p-1.5';      Description = 'Padding 6px → p-1.5' }
    @{ Pattern = 'm-\[6px\]';      Replacement = 'm-1.5';      Description = 'Margin 6px → m-1.5' }
    
    # Border radius
    @{ Pattern = 'rounded-\[6px\]';   Replacement = 'rounded-md';   Description = 'Radius 6px → rounded-md' }
    @{ Pattern = 'rounded-\[8px\]';   Replacement = 'rounded-lg';   Description = 'Radius 8px → rounded-lg' }
    @{ Pattern = 'rounded-\[12px\]';  Replacement = 'rounded-xl';   Description = 'Radius 12px → rounded-xl' }
    @{ Pattern = 'rounded-\[16px\]';  Replacement = 'rounded-2xl';  Description = 'Radius 16px → rounded-2xl' }
)

# Get all HTML files in docs
$files = Get-ChildItem -Path "src\app\modules\docs" -Filter "*.html" -Recurse -ErrorAction SilentlyContinue

if (!$files) {
    Write-Host "❌ No HTML files found" -ForegroundColor Red
    exit 1
}

Write-Host "📦 Found $($files.Count) HTML files to process`n" -ForegroundColor Green

$totalReplacements = 0
$filesChanged = 0
$changeLog = @()

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if (!$content) { continue }
    
    $originalContent = $content
    $fileChanges = @()
    
    foreach ($rule in $replacements) {
        $matches = [regex]::Matches($content, $rule.Pattern)
        
        if ($matches.Count -gt 0) {
            $content = $content -replace $rule.Pattern, $rule.Replacement
            
            $fileChanges += @{
                Pattern = $rule.Pattern
                Replacement = $rule.Replacement
                Count = $matches.Count
                Description = $rule.Description
            }
            
            $totalReplacements += $matches.Count
        }
    }
    
    if ($fileChanges.Count -gt 0) {
        $filesChanged++
        $relativePath = $file.FullName.Replace((Get-Location).Path + '\', '')
        
        Write-Host "[$filesChanged] $relativePath" -ForegroundColor Yellow
        foreach ($change in $fileChanges) {
            Write-Host "    ✓ $($change.Count)× $($change.Description)" -ForegroundColor Green
        }
        
        $changeLog += @{
            File = $relativePath
            Changes = $fileChanges
        }
        
        if (!$DryRun) {
            Set-Content -Path $file.FullName -Value $content -NoNewline -Encoding UTF8
        }
    }
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nFiles changed       : $filesChanged" -ForegroundColor White
Write-Host "Total replacements : $totalReplacements" -ForegroundColor $(if ($totalReplacements -gt 0) { 'Green' } else { 'Gray' })
Write-Host "Mode               : $(if ($DryRun) { 'DRY RUN (No changes written)' } else { 'APPLIED' })" -ForegroundColor $(if ($DryRun) { 'Yellow' } else { 'Green' })

if ($DryRun) {
    Write-Host "`n💡 Run without -DryRun flag to apply changes" -ForegroundColor Cyan
}

# Save detailed log
if ($filesChanged -gt 0) {
    $logPath = "documents\verification\hardcoded-fixes-$(Get-Date -Format 'yyyy-MM-dd-HHmm').md"
    
    $report = @"
# HARDCODED VALUES FIX REPORT

**Generated**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Files Changed**: $filesChanged  
**Total Replacements**: $totalReplacements  
**Mode**: $(if ($DryRun) { 'DRY RUN' } else { 'APPLIED' })

---

## 📊 CHANGES BY FILE

"@
    
    foreach ($log in $changeLog) {
        $report += "`n### $($log.File)`n`n"
        foreach ($change in $log.Changes) {
            $report += "- **$($change.Count)×** $($change.Description)`n"
            $report += "  - ``$($change.Pattern)`` → ``$($change.Replacement)```n`n"
        }
    }
    
    $report += @"

---

## 🎯 REPLACEMENT RULES USED

| Pattern | Replacement | Description |
|:---|:---|:---|
"@
    
    foreach ($rule in $replacements) {
        $report += "| ``$($rule.Pattern)`` | ``$($rule.Replacement)`` | $($rule.Description) |`n"
    }
    
    $report += "`n---`n`n**End of Report**`n"
    
    $report | Out-File -FilePath $logPath -Encoding UTF8
    Write-Host "`n✅ Detailed log saved: $logPath" -ForegroundColor Green
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  $(if ($DryRun) { 'DRY RUN COMPLETE' } else { 'FIX COMPLETE' })" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

return @{
    FilesChanged = $filesChanged
    TotalReplacements = $totalReplacements
    DryRun = $DryRun
}
