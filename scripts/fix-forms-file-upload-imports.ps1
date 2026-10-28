# Fix remaining relative imports in forms-file-upload

$files = @(
  'projects\olkit\forms-file-upload\src\file-item.component.ts',
  'projects\olkit\forms-file-upload\src\file-upload.component.ts'
)

$replacements = @{
  "from '../../progress/progress.component'" = "from '@edmicro/olkit/progress'"
  'from "../../progress/progress.component"' = 'from "@edmicro/olkit/progress"'
  "from '../../button/button.component'" = "from '@edmicro/olkit/button'"
  'from "../../button/button.component"' = 'from "@edmicro/olkit/button"'
  "from '../../image-preview/image-preview.component'" = "from '@edmicro/olkit/image-preview'"
  'from "../../image-preview/image-preview.component"' = 'from "@edmicro/olkit/image-preview"'
}

$totalFixed = 0

foreach ($file in $files) {
  if (Test-Path $file) {
    $content = Get-Content -Path $file -Raw
    $originalContent = $content
    
    foreach ($pattern in $replacements.Keys) {
      $replacement = $replacements[$pattern]
      $content = $content -replace [regex]::Escape($pattern), $replacement
    }
    
    if ($content -ne $originalContent) {
      Set-Content -Path $file -Value $content -NoNewline
      Write-Host "Fixed: $file" -ForegroundColor Cyan
      $totalFixed++
    } else {
      Write-Host "No changes: $file" -ForegroundColor Yellow
    }
  } else {
    Write-Host "Not found: $file" -ForegroundColor Red
  }
}

Write-Host "`nDone! Fixed $totalFixed files." -ForegroundColor Green
