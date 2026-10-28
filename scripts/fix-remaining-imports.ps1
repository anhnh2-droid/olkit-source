# Fix remaining import issues in self-study feature

Write-Host "Fixing remaining imports..." -ForegroundColor Cyan

# Fix OlDropdownItem import in test-filters
$filterFile = "src/app/modules/onluyenv4/features/self-study/pages/tests/test-filters/test-filters.ts"
if (Test-Path $filterFile) {
  $content = Get-Content $filterFile -Raw
  $content = $content -replace "import \{ OlDropdown \} from '@edmicro/olkit/dropdown'", "import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown'"
  Set-Content $filterFile $content -NoNewline
  Write-Host "  ✓ Fixed OlDropdownItem import in: $filterFile" -ForegroundColor Green
}

# Fix OlTableRow import in test-table
$tableFile = "src/app/modules/onluyenv4/features/self-study/pages/tests/test-table/test-table.ts"
if (Test-Path $tableFile) {
  $content = Get-Content $tableFile -Raw
  $content = $content -replace "import \{ OlTable \} from '@edmicro/olkit/table'", "import { OlTable, OlTableRow } from '@edmicro/olkit/table'"
  Set-Content $tableFile $content -NoNewline
  Write-Host "  ✓ Fixed OlTableRow import in: $tableFile" -ForegroundColor Green
}

# Fix SelectOption import in tests
$testsFile = "src/app/modules/onluyenv4/features/self-study/pages/tests/tests.ts"
if (Test-Path $testsFile) {
  $content = Get-Content $testsFile -Raw
  $content = $content -replace "import \{ OlSelect \} from '@edmicro/olkit/forms-select'", "import { OlSelect, type SelectOption } from '@edmicro/olkit/forms-select'"
  Set-Content $testsFile $content -NoNewline
  Write-Host "  ✓ Fixed SelectOption import in: $testsFile" -ForegroundColor Green
}

Write-Host "`nAll remaining imports fixed!" -ForegroundColor Green
