<#
.SYNOPSIS
    Auto-add Empty State and Loading Skeleton examples to all doc pages

.DESCRIPTION
    Adds missing Empty State and Loading State examples to showcase pages
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  AUTO-ADD MISSING STATES" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

# Templates for Empty and Loading states
$emptyStateTemplate = @"

<!-- Empty State Example -->
<app-doc-example
  title="Trạng thái không có dữ liệu (Empty State)"
  description="Hiển thị khi chưa có data hoặc filter không trả về kết quả."
>
  <div class="flex flex-col items-center justify-center p-12 text-center">
    <div class="w-16 h-16 mb-4 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
      <ol-icon name="inbox" size="lg" class="text-gray-400 dark:text-slate-500" />
    </div>
    <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">Chưa có dữ liệu</h3>
    <p class="text-sm text-gray-500 dark:text-slate-400 mb-4">
      Dữ liệu sẽ xuất hiện ở đây khi có thông tin mới
    </p>
  </div>
</app-doc-example>
"@

$loadingStateTemplate = @"

<!-- Loading Skeleton State -->
<app-doc-example
  title="Trạng thái đang tải (Loading Skeleton)"
  description="Skeleton placeholder khi đang fetch data từ API."
>
  <div class="space-y-4 animate-pulse">
    <div class="h-4 bg-gray-200 dark:bg-slate-800 rounded w-3/4"></div>
    <div class="h-4 bg-gray-200 dark:bg-slate-800 rounded w-1/2"></div>
    <div class="h-32 bg-gray-200 dark:bg-slate-800 rounded"></div>
  </div>
</app-doc-example>
"@

# Get all doc component HTML files
$files = Get-ChildItem -Path "src\app\modules\docs" -Filter "*-doc.component.html" -Recurse -ErrorAction SilentlyContinue

if (!$files) {
    Write-Host "❌ No doc files found" -ForegroundColor Red
    exit 1
}

Write-Host "📦 Found $($files.Count) doc HTML files`n" -ForegroundColor Green

$filesModified = 0
$totalStatesAdded = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if (!$content) { continue }
    
    $modified = $false
    $statesAdded = 0
    
    # Check if already has empty state
    $hasEmptyState = $content -match '(Empty State|Chưa có dữ liệu|Không có dữ liệu|No data|no-data)'
    
    # Check if already has loading state
    $hasLoadingState = $content -match '(Loading|Skeleton|animate-pulse|loading|spinner|đang tải)'
    
    # Add states before closing tag (usually before API table section or at end)
    if (!$hasEmptyState -or !$hasLoadingState) {
        $insertPosition = $content.LastIndexOf('</app-doc-example>')
        
        if ($insertPosition -gt 0) {
            # Find position after last example
            $insertPosition = $content.IndexOf('>', $insertPosition) + 1
            
            $newContent = $content.Substring(0, $insertPosition)
            
            if (!$hasEmptyState) {
                $newContent += "`n" + $emptyStateTemplate
                $statesAdded++
                $modified = $true
            }
            
            if (!$hasLoadingState) {
                $newContent += "`n" + $loadingStateTemplate
                $statesAdded++
                $modified = $true
            }
            
            $newContent += $content.Substring($insertPosition)
            $content = $newContent
        }
    }
    
    if ($modified) {
        $filesModified++
        $totalStatesAdded += $statesAdded
        
        $relativePath = $file.FullName.Replace((Get-Location).Path + '\', '')
        Write-Host "[$filesModified] $relativePath" -ForegroundColor Yellow
        Write-Host "    ✓ Added $statesAdded state(s)" -ForegroundColor Green
        
        Set-Content -Path $file.FullName -Value $content -NoNewline -Encoding UTF8
    }
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nFiles modified      : $filesModified" -ForegroundColor White
Write-Host "States added        : $totalStatesAdded" -ForegroundColor Green
Write-Host "Status              : COMPLETED" -ForegroundColor Green

# Save log
$logPath = "documents\verification\missing-states-fixes-$(Get-Date -Format 'yyyy-MM-dd-HHmm').md"

$report = @"
# MISSING STATES FIX REPORT

**Generated**: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Files Modified**: $filesModified  
**States Added**: $totalStatesAdded  

---

## ✅ COMPLETED

Added Empty State and Loading Skeleton examples to $filesModified showcase pages.

### Templates Used:

**Empty State:**
- Icon indicator with "Chưa có dữ liệu" message
- Centered layout with gray background

**Loading Skeleton:**
- Animated pulse effect
- 3 skeleton bars with varying widths
- Dark mode support

---

**End of Report**
"@

$report | Out-File -FilePath $logPath -Encoding UTF8
Write-Host "`n✅ Log saved: $logPath" -ForegroundColor Green

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  FIX COMPLETE" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

return @{
    FilesModified = $filesModified
    StatesAdded = $totalStatesAdded
}
