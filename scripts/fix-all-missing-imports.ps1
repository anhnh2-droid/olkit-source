# Comprehensive fix for all missing imports in documentation

Write-Host "Scanning and fixing all missing imports..." -ForegroundColor Cyan

$fixes = @{
  # Bottom Nav
  "OlBottomNavItem" = @{
    pattern = "import \{ OlBottomNav \} from '@edmicro/olkit/bottom-nav'"
    replacement = "import { OlBottomNav, OlBottomNavItem } from '@edmicro/olkit/bottom-nav'"
  }
  
  # Dropdown
  "OlDropdownItem" = @{
    pattern = "import \{ OlDropdown \} from '@edmicro/olkit/dropdown'"
    replacement = "import { OlDropdown, OlDropdownItem, OlDropdownHeader, OlDropdownSearch, OlDropdownState } from '@edmicro/olkit/dropdown'"
  }
  
  # Sidebar
  "OlSidebarItem" = @{
    pattern = "import \{ OlSidebar \} from '@edmicro/olkit/sidebar'"
    replacement = "import { OlSidebar, OlSidebarItem, OlSidebarGroup } from '@edmicro/olkit/sidebar'"
  }
  
  # Navbar
  "OlNavbarItem" = @{
    pattern = "import \{ OlNavbar \} from '@edmicro/olkit/navbar'"
    replacement = "import { OlNavbar, OlNavbarItem } from '@edmicro/olkit/navbar'"
  }
  
  # Tabs
  "OlTabItem" = @{
    pattern = "import \{ OlTabs \} from '@edmicro/olkit/tabs'"
    replacement = "import { OlTabs, OlTabItem } from '@edmicro/olkit/tabs'"
  }
  
  # Table
  "OlTableRow" = @{
    pattern = "import \{ OlTable \} from '@edmicro/olkit/table'"
    replacement = "import { OlTable, OlTableRow } from '@edmicro/olkit/table'"
  }
  
  # Drawer
  "OlDrawerHeader" = @{
    pattern = "import \{ OlDrawer \} from '@edmicro/olkit/drawer'"
    replacement = "import { OlDrawer, OlDrawerHeader, OlDrawerFooter, type DrawerPlacement } from '@edmicro/olkit/drawer'"
  }
  
  # Modal
  "OlModalHeader" = @{
    pattern = "import \{ OlModal \} from '@edmicro/olkit/modal'"
    replacement = "import { OlModal, OlModalHeader, type ModalSize, type ModalPlacement } from '@edmicro/olkit/modal'"
  }
  
  # Datepicker
  "OlDateRangePicker" = @{
    pattern = "import \{ OlDatepicker \} from '@edmicro/olkit/datepicker'"
    replacement = "import { OlDatepicker, OlDateRangePicker, type DateRange, type DatepickerPreset, formatDate } from '@edmicro/olkit/datepicker'"
  }
  
  # Button types
  "ButtonColor" = @{
    pattern = "import \{ OlButton \} from '@edmicro/olkit/button'"
    replacement = "import { OlButton, type ButtonColor } from '@edmicro/olkit/button'"
  }
  
  # Card types
  "CardVariant" = @{
    pattern = "import \{ OlCard \} from '@edmicro/olkit/card'"
    replacement = "import { OlCard, type CardVariant, type CardPadding, type CardShadow, type CardRadius } from '@edmicro/olkit/card'"
  }
  
  # File Upload
  "OlFileDropzone" = @{
    pattern = "import \{ OlFileUpload \} from '@edmicro/olkit/forms-file-upload'"
    replacement = "import { OlFileUpload, OlFileDropzone, OlFileItem, type FileKind, type FileRejection, type OlUploadFile, type OlPreviewImage, FILE_KIND_META, formatFileSize } from '@edmicro/olkit/forms-file-upload'"
  }
  
  # Helper
  "HelperRule" = @{
    pattern = "import \{ OlHelper \} from '@edmicro/olkit/forms-helper'"
    replacement = "import { OlHelper, type HelperRule } from '@edmicro/olkit/forms-helper'"
  }
  
  # Field size
  "FieldSize" = @{
    pattern = "import \{ OlInput \} from '@edmicro/olkit/forms-input'"
    replacement = "import { OlInput, type FieldSize } from '@edmicro/olkit/forms-input'"
  }
  
  # Progress overlay
  "OlProgressBarTop" = @{
    pattern = "import \{ OlProgress \} from '@edmicro/olkit/progress'"
    replacement = "import { OlProgress, OlProgressBarTop, OlLoadingOverlay } from '@edmicro/olkit/progress'"
  }
  
  # App Header
  "OL_APP_HEADER_TEMPLATES" = @{
    pattern = "import \{ OlAppHeader \} from '@edmicro/olkit/app-header'"
    replacement = "import { OlAppHeader, OL_APP_HEADER_TEMPLATES } from '@edmicro/olkit/app-header'"
  }
}

# Find all TypeScript files in docs and onluyenv4
$files = Get-ChildItem -Path "src/app/modules" -Filter "*.ts" -Recurse | Where-Object { $_.FullName -notlike "*node_modules*" }

$fixedCount = 0

foreach ($file in $files) {
  $content = Get-Content $file.FullName -Raw
  $originalContent = $content
  $fileFixed = $false
  
  foreach ($fix in $fixes.GetEnumerator()) {
    if ($content -match [regex]::Escape($fix.Value.pattern)) {
      $content = $content -replace [regex]::Escape($fix.Value.pattern), $fix.Value.replacement
      $fileFixed = $true
    }
  }
  
  if ($fileFixed) {
    Set-Content $file.FullName $content -NoNewline
    $fixedCount++
    Write-Host "  ✓ Fixed: $($file.FullName.Replace((Get-Location).Path + '\', ''))" -ForegroundColor Green
  }
}

Write-Host "`nFixed $fixedCount files!" -ForegroundColor Green
