# Fix missing type imports in documentation files

Write-Host "Fixing missing type imports..." -ForegroundColor Cyan

# Fix SelectOption imports
$selectFiles = @(
  "src/app/modules/onluyenv4/features/reports/pages/reports/reports.ts",
  "src/app/modules/onluyenv4/features/homeroom/pages/student-assignments/student-assignments.ts"
)

foreach ($file in $selectFiles) {
  if (Test-Path $file) {
    $content = Get-Content $file -Raw
    # Add SelectOption to import from forms-select
    $content = $content -replace "import \{ OlSelect \} from '@edmicro/olkit/forms-select';", "import { OlSelect, type SelectOption } from '@edmicro/olkit/forms-select';"
    Set-Content $file $content -NoNewline
    Write-Host "  ✓ Fixed SelectOption import in: $file" -ForegroundColor Green
  }
}

# Fix BadgeColor import
$badgeFile = "src/app/modules/onluyenv4/features/homeroom/pages/student-assignments/student-assignments.ts"
if (Test-Path $badgeFile) {
  $content = Get-Content $badgeFile -Raw
  # Add BadgeColor to imports - find OlBadge import and add type
  $content = $content -replace "import \{ OlBadge \} from '@edmicro/olkit/badge';", "import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge';"
  Set-Content $badgeFile $content -NoNewline
  Write-Host "  ✓ Fixed BadgeColor import in: $badgeFile" -ForegroundColor Green
}

# Fix SegmentedOption import
$segmentedFile = "src/app/modules/onluyenv4/features/homeroom/pages/student-assignments/student-assignments.ts"
if (Test-Path $segmentedFile) {
  $content = Get-Content $segmentedFile -Raw
  # Add SegmentedOption to imports
  $content = $content -replace "import \{ OlSegmented \} from '@edmicro/olkit/forms-segmented';", "import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';"
  Set-Content $segmentedFile $content -NoNewline
  Write-Host "  ✓ Fixed SegmentedOption import in: $segmentedFile" -ForegroundColor Green
}

Write-Host "`nAll type imports fixed!" -ForegroundColor Green
