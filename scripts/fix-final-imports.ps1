# Fix final batch of import issues

Write-Host "Fixing final imports..." -ForegroundColor Cyan

# Fix SelectOption in report-question-modal
$reportModal = "src/app/modules/onluyenv4/features/self-study/pages/test-player/report-question-modal/report-question-modal.ts"
if (Test-Path $reportModal) {
  $content = Get-Content $reportModal -Raw
  $content = $content -replace "import \{ OlSelect \} from '@edmicro/olkit/forms-select'", "import { OlSelect, type SelectOption } from '@edmicro/olkit/forms-select'"
  Set-Content $reportModal $content -NoNewline
  Write-Host "  ✓ Fixed SelectOption in: $reportModal" -ForegroundColor Green
}

# Fix OlSidebarItem and SelectOption in subject-list
$subjectList = "src/app/modules/onluyenv4/features/self-study/pages/tests/subject-list/subject-list.ts"
if (Test-Path $subjectList) {
  $content = Get-Content $subjectList -Raw
  # Fix OlSidebarItem
  $content = $content -replace "import \{ OlSidebar \} from '@edmicro/olkit/sidebar'", "import { OlSidebar, OlSidebarItem } from '@edmicro/olkit/sidebar'"
  # Fix SelectOption
  $content = $content -replace "import \{ OlSelect \} from '@edmicro/olkit/forms-select'", "import { OlSelect, type SelectOption } from '@edmicro/olkit/forms-select'"
  Set-Content $subjectList $content -NoNewline
  Write-Host "  ✓ Fixed OlSidebarItem and SelectOption in: $subjectList" -ForegroundColor Green
}

# Fix SegmentedOption in test-filters
$testFilters = "src/app/modules/onluyenv4/features/self-study/pages/tests/test-filters/test-filters.ts"
if (Test-Path $testFilters) {
  $content = Get-Content $testFilters -Raw
  $content = $content -replace "import \{ OlSegmented \} from '@edmicro/olkit/forms-segmented'", "import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented'"
  Set-Content $testFilters $content -NoNewline
  Write-Host "  ✓ Fixed SegmentedOption in: $testFilters" -ForegroundColor Green
}

Write-Host "`nAll final imports fixed!" -ForegroundColor Green
