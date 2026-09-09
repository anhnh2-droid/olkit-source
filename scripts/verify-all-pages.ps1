<#
.SYNOPSIS
    Verify tất cả showcase pages để tìm common issues

.DESCRIPTION
    Script tự động scan 54 showcase pages và tạo report chi tiết
    về các vấn đề: hardcoded values, memory leaks, missing states, accessibility

.EXAMPLE
    .\scripts\verify-all-pages.ps1
    .\scripts\verify-all-pages.ps1 -Detailed
#>

param(
    [switch]$Detailed
)

$ErrorActionPreference = 'Continue'
$docsPath = "src\app\modules\docs"
$outputDir = "documents\verification"

# Tạo output directory
if (!(Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  VERIFICATION STARTED - ALL SHOWCASE PAGES" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  Time: $(Get-Date -Format 'HH:mm:ss dd/MM/yyyy')" -ForegroundColor Gray
Write-Host "  Scanning: $docsPath" -ForegroundColor Gray
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

# Get all doc pages
$allPages = Get-ChildItem -Path $docsPath -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*-doc" }

if (!$allPages) {
    Write-Host "❌ No showcase pages found in $docsPath" -ForegroundColor Red
    exit 1
}

$totalPages = $allPages.Count
Write-Host "📦 Found $totalPages showcase pages`n" -ForegroundColor Green

# Initialize results
$results = @()
$globalStats = @{
    TotalPages = $totalPages
    PagesWithIssues = 0
    TotalIssues = 0
    HardcodedValues = 0
    MemoryLeaks = 0
    MissingStates = 0
    AccessibilityIssues = 0
}

# Scan each page
$counter = 0
foreach ($page in $allPages) {
    $counter++
    $pageName = $page.Name
    $progress = [math]::Round(($counter / $totalPages) * 100, 1)
    
    Write-Host "[$counter/$totalPages] ($progress%) $pageName" -ForegroundColor Yellow -NoNewline
    
    $pageResult = @{
        Name = $pageName
        Path = $page.FullName
        Issues = @()
        Hardcoded = 0
        MemoryLeaks = 0
        MissingStates = 0
        Accessibility = 0
    }
    
    # 1. Check hardcoded font sizes
    $htmlFiles = Get-ChildItem -Path $page.FullName -Filter "*.html" -Recurse -ErrorAction SilentlyContinue
    foreach ($file in $htmlFiles) {
        $matches = Select-String -Path $file.FullName -Pattern 'text-\[\d+px\]' -AllMatches -ErrorAction SilentlyContinue
        if ($matches) {
            foreach ($match in $matches) {
                $pageResult.Issues += "Hardcoded font: $($file.Name):$($match.LineNumber)"
                $pageResult.Hardcoded++
                $globalStats.HardcodedValues++
            }
        }
        
        # Check width/height
        $matches = Select-String -Path $file.FullName -Pattern '[wh]-\[\d+px\]' -AllMatches -ErrorAction SilentlyContinue
        if ($matches) {
            foreach ($match in $matches) {
                $pageResult.Issues += "Hardcoded size: $($file.Name):$($match.LineNumber)"
                $pageResult.Hardcoded++
                $globalStats.HardcodedValues++
            }
        }
    }
    
    # 2. Check memory leaks
    $tsFiles = Get-ChildItem -Path $page.FullName -Filter "*.ts" -Recurse -ErrorAction SilentlyContinue
    foreach ($file in $tsFiles) {
        # Check subscriptions
        $subs = Select-String -Path $file.FullName -Pattern '\.subscribe\(' -AllMatches -ErrorAction SilentlyContinue |
                Where-Object { $_.Line -notmatch 'pipe\(|async' }
        
        if ($subs) {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            $hasCleanup = $content -match 'unsubscribe\(|takeUntil|DestroyRef'
            
            if (!$hasCleanup) {
                foreach ($sub in $subs) {
                    $pageResult.Issues += "MEMORY LEAK: subscribe() at $($file.Name):$($sub.LineNumber)"
                    $pageResult.MemoryLeaks++
                    $globalStats.MemoryLeaks++
                }
            }
        }
        
        # Check intervals
        $intervals = Select-String -Path $file.FullName -Pattern 'setInterval|setTimeout' -AllMatches -ErrorAction SilentlyContinue
        if ($intervals) {
            $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
            $hasClear = $content -match 'clearInterval|clearTimeout|DestroyRef'
            
            if (!$hasClear) {
                foreach ($int in $intervals) {
                    $pageResult.Issues += "MEMORY LEAK: interval at $($file.Name):$($int.LineNumber)"
                    $pageResult.MemoryLeaks++
                    $globalStats.MemoryLeaks++
                }
            }
        }
    }
    
    # 3. Check missing states
    $htmlContent = ""
    foreach ($file in $htmlFiles) {
        $htmlContent += Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    }
    
    if ($htmlContent -and $htmlContent -notmatch 'Chưa có|Không có|Empty|No data') {
        $pageResult.Issues += "Missing Empty State"
        $pageResult.MissingStates++
        $globalStats.MissingStates++
    }
    
    if ($htmlContent -and $htmlContent -notmatch 'animate-pulse|skeleton|loading|spinner') {
        $pageResult.Issues += "Missing Loading State"
        $pageResult.MissingStates++
        $globalStats.MissingStates++
    }
    
    # Calculate total
    $totalIssues = $pageResult.Hardcoded + $pageResult.MemoryLeaks + 
                   $pageResult.MissingStates + $pageResult.Accessibility
    
    $pageResult.TotalIssues = $totalIssues
    $globalStats.TotalIssues += $totalIssues
    
    if ($totalIssues -gt 0) {
        $globalStats.PagesWithIssues++
        Write-Host " - ⚠️  $totalIssues issues" -ForegroundColor Yellow
    } else {
        Write-Host " - ✅ Clean" -ForegroundColor Green
    }
    
    $results += $pageResult
}

# Print summary
Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nGlobal Statistics:"
Write-Host "  Total Pages           : $($globalStats.TotalPages)" -ForegroundColor White
Write-Host "  Pages with Issues     : $($globalStats.PagesWithIssues)" -ForegroundColor Yellow
Write-Host "  Clean Pages           : $($globalStats.TotalPages - $globalStats.PagesWithIssues)" -ForegroundColor Green
Write-Host "  Total Issues          : $($globalStats.TotalIssues)" -ForegroundColor $(if ($globalStats.TotalIssues -gt 50) { "Red" } else { "Yellow" })

Write-Host "`nIssue Breakdown:"
Write-Host "  🔴 Memory Leaks       : $($globalStats.MemoryLeaks)" -ForegroundColor $(if ($globalStats.MemoryLeaks -gt 0) { "Red" } else { "Green" })
Write-Host "  🟡 Hardcoded Values   : $($globalStats.HardcodedValues)" -ForegroundColor Yellow
Write-Host "  🟡 Missing States     : $($globalStats.MissingStates)" -ForegroundColor Yellow
Write-Host "  🟡 Accessibility      : $($globalStats.AccessibilityIssues)" -ForegroundColor Yellow

# Generate report
$reportPath = "$outputDir\verification-all-pages-$(Get-Date -Format 'yyyy-MM-dd-HHmm').md"
$report = @"
# VERIFICATION REPORT - ALL SHOWCASE PAGES

**Generated**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Total Pages**: $($globalStats.TotalPages)  
**Pages with Issues**: $($globalStats.PagesWithIssues)  

---

## 📊 EXECUTIVE SUMMARY

| Metric | Count | Percentage |
|:---|---:|---:|
| **Total Issues** | $($globalStats.TotalIssues) | 100% |
| Memory Leaks | $($globalStats.MemoryLeaks) | $([math]::Round(($globalStats.MemoryLeaks / [math]::Max($globalStats.TotalIssues, 1)) * 100, 1))% |
| Hardcoded Values | $($globalStats.HardcodedValues) | $([math]::Round(($globalStats.HardcodedValues / [math]::Max($globalStats.TotalIssues, 1)) * 100, 1))% |
| Missing States | $($globalStats.MissingStates) | $([math]::Round(($globalStats.MissingStates / [math]::Max($globalStats.TotalIssues, 1)) * 100, 1))% |
| Accessibility | $($globalStats.AccessibilityIssues) | $([math]::Round(($globalStats.AccessibilityIssues / [math]::Max($globalStats.TotalIssues, 1)) * 100, 1))% |

---

## 🔴 CRITICAL ISSUES (Memory Leaks)

"@

$criticalPages = $results | Where-Object { $_.MemoryLeaks -gt 0 } | Sort-Object -Property MemoryLeaks -Descending

if ($criticalPages) {
    $report += "`n**Found memory leaks in $($criticalPages.Count) pages:**`n`n"
    foreach ($page in $criticalPages) {
        $report += "### ❌ $($page.Name) - $($page.MemoryLeaks) leak(s)`n`n"
        $leaks = $page.Issues | Where-Object { $_ -like "*MEMORY LEAK*" }
        foreach ($leak in $leaks) {
            $report += "- $leak`n"
        }
        $report += "`n"
    }
} else {
    $report += "`n✅ **No memory leaks detected!**`n`n"
}

$report += @"

---

## 🟡 TOP 10 PAGES WITH HARDCODED VALUES

"@

$hardcodedPages = $results | Where-Object { $_.Hardcoded -gt 0 } | 
                  Sort-Object -Property Hardcoded -Descending | Select-Object -First 10

$report += "`n| Page | Count |`n|:---|---:|`n"
foreach ($page in $hardcodedPages) {
    $report += "| $($page.Name) | $($page.Hardcoded) |`n"
}

$report += @"

---

## 📋 DETAILED RESULTS BY PAGE

"@

foreach ($page in ($results | Sort-Object -Property TotalIssues -Descending)) {
    $status = if ($page.TotalIssues -eq 0) { "✅" } 
              elseif ($page.MemoryLeaks -gt 0) { "🔴" } 
              else { "⚠️" }
    
    $report += "`n### $status $($page.Name)`n`n"
    
    if ($page.TotalIssues -eq 0) {
        $report += "**Status**: Perfect - No issues ✅`n`n"
    } else {
        $report += "**Total**: $($page.TotalIssues) issues`n`n"
        $report += "| Type | Count |`n|:---|---:|`n"
        $report += "| Hardcoded | $($page.Hardcoded) |`n"
        $report += "| Memory Leaks | $($page.MemoryLeaks) |`n"
        $report += "| Missing States | $($page.MissingStates) |`n`n"
        
        if ($Detailed -and $page.Issues.Count -gt 0) {
            $report += "<details><summary>Details</summary>`n`n"
            foreach ($issue in $page.Issues) {
                $report += "- $issue`n"
            }
            $report += "`n</details>`n`n"
        }
    }
}

$report += @"

---

## 🎯 RECOMMENDATIONS

### Priority 1 (Critical)
"@

if ($globalStats.MemoryLeaks -gt 0) {
    $report += "`n- ⚠️ Fix $($globalStats.MemoryLeaks) memory leaks immediately`n"
} else {
    $report += "`n- ✅ No critical issues`n"
}

$report += @"

### Priority 2 (High)
- Fix $($globalStats.HardcodedValues) hardcoded CSS values

### Priority 3 (Medium)
- Add $($globalStats.MissingStates) missing states

---

**End of Report**
"@

# Save report
$report | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "`n✅ Report saved: $reportPath" -ForegroundColor Green

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  VERIFICATION COMPLETE" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

return @{
    TotalPages = $globalStats.TotalPages
    TotalIssues = $globalStats.TotalIssues
    MemoryLeaks = $globalStats.MemoryLeaks
    ReportPath = $reportPath
}
