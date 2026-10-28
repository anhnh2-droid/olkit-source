# Fix animations.css imports for secondary entry points
# Copy animations.css from core and update import paths

$sourceFile = 'projects\olkit\core\src\styles\animations.css'
$components = @('speed-dial', 'banner', 'toast')

foreach ($component in $components) {
  $targetDir = "projects\olkit\$component\src\styles"
  $targetFile = Join-Path $targetDir "animations.css"
  $componentFile = "projects\olkit\$component\src\$component.component.ts"
  
  # Create styles directory if needed
  if (-not (Test-Path $targetDir)) {
    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    Write-Host "Created directory: $targetDir" -ForegroundColor Green
  }
  
  # Copy animations.css
  if (-not (Test-Path $targetFile)) {
    Copy-Item -Path $sourceFile -Destination $targetFile -Force
    Write-Host "Copied animations.css to: $component" -ForegroundColor Cyan
  }
  
  # Fix import path in component file
  if (Test-Path $componentFile) {
    $content = Get-Content -Path $componentFile -Raw
    $originalContent = $content
    
    # Replace '../shared/styles/animations.css' with './styles/animations.css'
    $content = $content -replace "\.\./shared/styles/animations\.css", "./styles/animations.css"
    
    if ($content -ne $originalContent) {
      Set-Content -Path $componentFile -Value $content -NoNewline
      Write-Host "Fixed import in: $componentFile" -ForegroundColor Yellow
    }
  }
}

Write-Host "`nDone! Fixed $($components.Count) components." -ForegroundColor Green
