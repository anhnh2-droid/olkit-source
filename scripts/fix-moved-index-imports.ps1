# Fix import paths in moved index.ts files
# Replace './src/' with './' since files are now inside src/ directory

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
$totalFixed = 0

foreach ($component in $entryPoints) {
  $indexPath = Join-Path $basePath "$component\src\index.ts"
  
  if (Test-Path $indexPath) {
    $content = Get-Content -Path $indexPath -Raw
    $originalContent = $content
    
    # Replace './src/' with './' in export statements
    $content = $content -replace "from '\./src/", "from './"
    $content = $content -replace 'from "\./src/', 'from "./'
    
    if ($content -ne $originalContent) {
      Set-Content -Path $indexPath -Value $content -NoNewline
      Write-Host "Fixed: $indexPath" -ForegroundColor Cyan
      $totalFixed++
    } else {
      Write-Host "No changes needed: $indexPath" -ForegroundColor Yellow
    }
  } else {
    Write-Host "Not found: $indexPath" -ForegroundColor Red
  }
}

Write-Host "`nDone! Fixed $totalFixed files." -ForegroundColor Green
