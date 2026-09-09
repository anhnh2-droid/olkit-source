<#
.SYNOPSIS
    Migrate *ngIf/*ngFor to Angular 19+ control flow syntax

.DESCRIPTION
    Converts old structural directives to new @if/@for syntax
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  MIGRATE TO ANGULAR CONTROL FLOW" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

$files = Get-ChildItem -Path "projects\olkit\src\lib" -Filter "*.html" -Recurse

Write-Host "📦 Found $($files.Count) HTML files in library`n" -ForegroundColor Green

$totalMigrations = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $original = $content
    $fileMigrations = 0
    
    # Simple *ngIf="condition" → @if (condition) { }
    # Pattern: <tag *ngIf="condition">...</tag>
    $pattern = '(<(\w+)([^>]*?)\*ngIf="([^"]+)"([^>]*?)>)(.*?)</\2>'
    $content = [regex]::Replace($content, $pattern, {
        param($match)
        $tag = $match.Groups[2].Value
        $beforeAttrs = $match.Groups[3].Value
        $condition = $match.Groups[4].Value
        $afterAttrs = $match.Groups[5].Value
        $innerContent = $match.Groups[6].Value
        
        "@if ($condition) {`n  <$tag$beforeAttrs$afterAttrs>$innerContent</$tag>`n}"
    }, [System.Text.RegularExpressions.RegexOptions]::Singleline)
    
    # *ngFor="let item of items" → @for (item of items; track item) { }
    # This is complex, simplified version:
    $pattern2 = '(<(\w+)([^>]*?)\*ngFor="let (\w+) of ([^;"]+)(; track ([^"]+))?"([^>]*?)>)(.*?)</\2>'
    $content = [regex]::Replace($content, $pattern2, {
        param($match)
        $tag = $match.Groups[2].Value
        $beforeAttrs = $match.Groups[3].Value
        $itemVar = $match.Groups[4].Value
        $collection = $match.Groups[5].Value
        $trackExpr = if ($match.Groups[7].Success) { $match.Groups[7].Value } else { $itemVar }
        $afterAttrs = $match.Groups[8].Value
        $innerContent = $match.Groups[9].Value
        
        "@for ($itemVar of $collection; track $trackExpr) {`n  <$tag$beforeAttrs$afterAttrs>$innerContent</$tag>`n}"
    }, [System.Text.RegularExpressions.RegexOptions]::Singleline)
    
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline -Encoding UTF8
        
        $ngIfCount = ([regex]::Matches($original, '\*ngIf=')).Count - ([regex]::Matches($content, '\*ngIf=')).Count
        $ngForCount = ([regex]::Matches($original, '\*ngFor=')).Count - ([regex]::Matches($content, '\*ngFor=')).Count
        $fileMigrations = $ngIfCount + $ngForCount
        $totalMigrations += $fileMigrations
        
        $relativePath = $file.FullName.Replace((Get-Location).Path + '\', '')
        Write-Host "✓ $relativePath" -ForegroundColor Green
        Write-Host "  Migrated: $ngIfCount *ngIf, $ngForCount *ngFor" -ForegroundColor Gray
    }
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nTotal migrations: $totalMigrations" -ForegroundColor Green
Write-Host "Status: COMPLETED" -ForegroundColor Green

$logPath = "documents\verification\control-flow-migration-$(Get-Date -Format 'yyyy-MM-dd-HHmm').md"
$report = @"
# CONTROL FLOW MIGRATION REPORT

**Generated**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Total Migrations**: $totalMigrations  

---

## ✅ COMPLETED

Migrated Angular structural directives to new control flow syntax:
- \`*ngIf="condition"\` → \`@if (condition) { }\`
- \`*ngFor="let item of items"\` → \`@for (item of items; track item) { }\`

---

**End of Report**
"@

$report | Out-File -FilePath $logPath -Encoding UTF8
Write-Host "`n✅ Report saved: $logPath" -ForegroundColor Green
Write-Host "`n"

return @{
    TotalMigrations = $totalMigrations
}
