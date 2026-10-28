# Fix field component imports from core → forms-shared

$files = @(
  'projects\olkit\forms-input\src\input.component.ts',
  'projects\olkit\forms-textarea\src\textarea.component.ts',
  'projects\olkit\forms-select\src\select.component.ts',
  'projects\olkit\forms-autocomplete\src\autocomplete.component.ts',
  'projects\olkit\forms-tag-input\src\tag-input.component.ts',
  'projects\olkit\forms-timepicker\src\timepicker.component.ts'
)

$count = 0
foreach ($file in $files) {
  $path = "d:\EDMICRO\ONLUYEN-V4\olkit-source\$file"
  if (Test-Path $path) {
    $content = Get-Content $path -Raw
    $original = $content
    
    # Fix all field-related imports
    $content = $content -replace "OlFieldFrame \} from '@edmicro/olkit/core'", "OlFieldFrame } from '@edmicro/olkit/forms-shared'"
    $content = $content -replace "OlFieldLabel \} from '@edmicro/olkit/core'", "OlFieldLabel } from '@edmicro/olkit/forms-shared'"
    $content = $content -replace "\} from '@edmicro/olkit/core';\r?\nimport \{ fieldLabelLayout", "} from '@edmicro/olkit/forms-shared';`nimport { fieldLabelLayout"
    $content = $content -replace "fieldLabelLayout, type LabelPosition \} from '@edmicro/olkit/core'", "fieldLabelLayout, type LabelPosition } from '@edmicro/olkit/forms-shared'"
    $content = $content -replace "FIELD_PADDING_X, FIELD_TEXT \} from '@edmicro/olkit/core'", "FIELD_PADDING_X, FIELD_TEXT } from '@edmicro/olkit/forms-shared'"
    
    if ($content -ne $original) {
      Set-Content $path -Value $content -NoNewline
      Write-Host "Fixed: $file" -ForegroundColor Green
      $count++
    }
  }
}

Write-Host "`nFixed $count files" -ForegroundColor Cyan
