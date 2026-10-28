# Fix index.ts locations for entry points
# Move index.ts from {component}/ to {component}/src/

$entryPoints = @(
  'aspect-ratio',
  'empty',
  'frame',
  'item',
  'jumbotron',
  'kbd',
  'logo',
  'pattern',
  'separator'
)

$basePath = 'projects\olkit'

foreach ($component in $entryPoints) {
  $oldPath = Join-Path $basePath "$component\index.ts"
  $newDir = Join-Path $basePath "$component\src"
  $newPath = Join-Path $newDir "index.ts"
  
  if (Test-Path $oldPath) {
    # Create src directory if it doesn't exist
    if (-not (Test-Path $newDir)) {
      New-Item -ItemType Directory -Path $newDir -Force | Out-Null
      Write-Host "Created directory: $newDir" -ForegroundColor Green
    }
    
    # Move index.ts
    Move-Item -Path $oldPath -Destination $newPath -Force
    Write-Host "Moved: $oldPath -> $newPath" -ForegroundColor Cyan
  } else {
    Write-Host "Not found: $oldPath" -ForegroundColor Yellow
  }
}

Write-Host "`nDone! Fixed $($entryPoints.Count) entry points." -ForegroundColor Green
