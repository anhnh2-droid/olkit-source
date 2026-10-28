# Auto-fix missing imports by analyzing error log

Write-Host "Auto-fixing missing imports from error log..." -ForegroundColor Cyan

# Read the error log
$logFile = "C:\Users\Admin\AppData\Local\Temp\trae-agent-toolhost\jobs\job-e0a952ef9a024ea38ca03f1e7102b148\output.log"
if (-not (Test-Path $logFile)) {
  Write-Host "Error log not found!" -ForegroundColor Red
  exit 1
}

$errors = Get-Content $logFile | Where-Object { $_ -match "Cannot find name" -or $_ -match "Did you mean" }

# Parse missing symbols and their files
$missingSymbols = @{}
foreach ($error in $errors) {
  if ($error -match "Cannot find name '([^']+)'.*\[plugin angular-compiler\]") {
    $symbol = $Matches[1]
    if (-not $missingSymbols.ContainsKey($symbol)) {
      $missingSymbols[$symbol] = @()
    }
  }
}

Write-Host "Found $($missingSymbols.Count) unique missing symbols" -ForegroundColor Yellow

# Map symbols to their entry points
$symbolMap = @{
  "OlBottomNavItem" = @{ entry = "bottom-nav"; symbols = @("OlBottomNavItem") }
  "OlDropdownItem" = @{ entry = "dropdown"; symbols = @("OlDropdownItem") }
  "OlDropdownHeader" = @{ entry = "dropdown"; symbols = @("OlDropdownHeader") }
  "OlDropdownSearch" = @{ entry = "dropdown"; symbols = @("OlDropdownSearch") }
  "OlDropdownState" = @{ entry = "dropdown"; symbols = @("OlDropdownState") }
  "OlSidebarItem" = @{ entry = "sidebar"; symbols = @("OlSidebarItem") }
  "OlSidebarGroup" = @{ entry = "sidebar"; symbols = @("OlSidebarGroup") }
  "OlNavbarItem" = @{ entry = "navbar"; symbols = @("OlNavbarItem") }
  "OlTabItem" = @{ entry = "tabs"; symbols = @("OlTabItem") }
  "OlTableRow" = @{ entry = "table"; symbols = @("OlTableRow") }
  "OlDrawerHeader" = @{ entry = "drawer"; symbols = @("OlDrawerHeader") }
  "OlDrawerFooter" = @{ entry = "drawer"; symbols = @("OlDrawerFooter") }
  "DrawerPlacement" = @{ entry = "drawer"; symbols = @("DrawerPlacement"); type = $true }
  "OlModalHeader" = @{ entry = "modal"; symbols = @("OlModalHeader") }
  "ModalSize" = @{ entry = "modal"; symbols = @("ModalSize"); type = $true }
  "ModalPlacement" = @{ entry = "modal"; symbols = @("ModalPlacement"); type = $true }
  "OlDateRangePicker" = @{ entry = "datepicker"; symbols = @("OlDateRangePicker") }
  "DateRange" = @{ entry = "datepicker"; symbols = @("DateRange"); type = $true }
  "DatepickerPreset" = @{ entry = "datepicker"; symbols = @("DatepickerPreset"); type = $true }
  "formatDate" = @{ entry = "datepicker"; symbols = @("formatDate") }
  "ButtonColor" = @{ entry = "button"; symbols = @("ButtonColor"); type = $true }
  "CardVariant" = @{ entry = "card"; symbols = @("CardVariant"); type = $true }
  "CardPadding" = @{ entry = "card"; symbols = @("CardPadding"); type = $true }
  "CardShadow" = @{ entry = "card"; symbols = @("CardShadow"); type = $true }
  "CardRadius" = @{ entry = "card"; symbols = @("CardRadius"); type = $true }
  "OlFileDropzone" = @{ entry = "forms-file-upload"; symbols = @("OlFileDropzone") }
  "OlFileItem" = @{ entry = "forms-file-upload"; symbols = @("OlFileItem") }
  "FileKind" = @{ entry = "forms-file-upload"; symbols = @("FileKind"); type = $true }
  "FileRejection" = @{ entry = "forms-file-upload"; symbols = @("FileRejection"); type = $true }
  "OlUploadFile" = @{ entry = "forms-file-upload"; symbols = @("OlUploadFile"); type = $true }
  "OlPreviewImage" = @{ entry = "forms-file-upload"; symbols = @("OlPreviewImage"); type = $true }
  "FILE_KIND_META" = @{ entry = "forms-file-upload"; symbols = @("FILE_KIND_META") }
  "formatFileSize" = @{ entry = "forms-file-upload"; symbols = @("formatFileSize") }
  "HelperRule" = @{ entry = "forms-helper"; symbols = @("HelperRule"); type = $true }
  "FieldSize" = @{ entry = "forms-shared"; symbols = @("FieldSize"); type = $true }
  "SelectOption" = @{ entry = "forms-select"; symbols = @("SelectOption"); type = $true }
  "SegmentedOption" = @{ entry = "forms-segmented"; symbols = @("SegmentedOption"); type = $true }
  "BadgeColor" = @{ entry = "badge"; symbols = @("BadgeColor"); type = $true }
  "OL_APP_HEADER_TEMPLATES" = @{ entry = "app-header"; symbols = @("OL_APP_HEADER_TEMPLATES") }
}

# Find all TS files and scan for missing imports
$files = Get-ChildItem -Path "src/app/modules" -Filter "*.ts" -Recurse
$fixedFiles = 0

foreach ($file in $files) {
  $content = Get-Content $file.FullName -Raw
  $modified = $false
  
  # Check each missing symbol
  foreach ($symbolName in $missingSymbols.Keys) {
    if (-not $symbolMap.ContainsKey($symbolName)) { continue }
    
    $mapping = $symbolMap[$symbolName]
    $entry = $mapping.entry
    
    # Check if file uses this symbol but doesn't import it
    if ($content -match "\b$symbolName\b" -and $content -match "from '@edmicro/olkit/$entry'") {
      # Find the import line for this entry point
      $pattern = "import \{([^\}]+)\} from '@edmicro/olkit/$entry'"
      if ($content -match $pattern) {
        $existingImports = $Matches[1].Trim()
        
        # Check if symbol already imported
        if ($existingImports -notmatch "\b$symbolName\b") {
          # Add the missing symbol
          $typePrefix = if ($mapping.type) { "type " } else { "" }
          $newImports = "$existingImports, $typePrefix$symbolName"
          $newLine = "import { $newImports } from '@edmicro/olkit/$entry'"
          $content = $content -replace [regex]::Escape($Matches[0]), $newLine
          $modified = $true
        }
      }
    }
  }
  
  if ($modified) {
    Set-Content $file.FullName $content -NoNewline
    $fixedFiles++
    Write-Host "  ✓ Fixed: $($file.FullName.Replace((Get-Location).Path + '\', ''))" -ForegroundColor Green
  }
}

Write-Host "`nFixed $fixedFiles files!" -ForegroundColor Green
