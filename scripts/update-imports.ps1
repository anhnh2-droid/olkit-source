# Script để cập nhật imports từ @edmicro/olkit sang secondary entry points

# Map component names -> secondary entry points
$componentMap = @{
    # Core components
    'OlButton' = '@edmicro/olkit/button'
    'OlDownloadAppButton' = '@edmicro/olkit/button'
    'ButtonColor' = '@edmicro/olkit/button'
    'ButtonSize' = '@edmicro/olkit/button'
    
    'OlTooltipDirective' = '@edmicro/olkit/tooltip'
    'OlTooltip' = '@edmicro/olkit/tooltip'
    
    'OlCard' = '@edmicro/olkit/card'
    
    'OlAvatar' = '@edmicro/olkit/avatar'
    'OlAvatarGroup' = '@edmicro/olkit/avatar'
    'AvatarSize' = '@edmicro/olkit/avatar'
    'AvatarStatus' = '@edmicro/olkit/avatar'
    
    'OlBadge' = '@edmicro/olkit/badge'
    'BadgeTheme' = '@edmicro/olkit/badge'
    'BadgeSize' = '@edmicro/olkit/badge'
    
    'OlModal' = '@edmicro/olkit/modal'
    'OlModalService' = '@edmicro/olkit/modal'
    
    'OlTable' = '@edmicro/olkit/table'
    'OlTableColumn' = '@edmicro/olkit/table'
    
    'OlSkeleton' = '@edmicro/olkit/skeleton'
    
    # Simple components
    'OlAlert' = '@edmicro/olkit/alert'
    'OlEmpty' = '@edmicro/olkit/empty'
    'OlSeparator' = '@edmicro/olkit/separator'
    'OlKbd' = '@edmicro/olkit/kbd'
    'OlPattern' = '@edmicro/olkit/pattern'
    'OlAspectRatio' = '@edmicro/olkit/aspect-ratio'
    'OlFrame' = '@edmicro/olkit/frame'
    'OlLogo' = '@edmicro/olkit/logo'
    'OlSpinner' = '@edmicro/olkit/spinner'
    'OlItem' = '@edmicro/olkit/item'
    'OlJumbotron' = '@edmicro/olkit/jumbotron'
    
    # Medium complexity components
    'OlAccordion' = '@edmicro/olkit/accordion'
    'OlAccordionItem' = '@edmicro/olkit/accordion'
    
    'OlBanner' = '@edmicro/olkit/banner'
    'OlBreadcrumb' = '@edmicro/olkit/breadcrumb'
    'OlBreadcrumbItem' = '@edmicro/olkit/breadcrumb'
    
    'OlButtonGroup' = '@edmicro/olkit/button-group'
    'OlCarousel' = '@edmicro/olkit/carousel'
    'OlCarouselItem' = '@edmicro/olkit/carousel'
    
    'OlClipboard' = '@edmicro/olkit/clipboard'
    'OlCollapse' = '@edmicro/olkit/collapse'
    
    'OlDeviceMockup' = '@edmicro/olkit/device-mockup'
    'OlDrawer' = '@edmicro/olkit/drawer'
    'OlDrawerService' = '@edmicro/olkit/drawer'
    
    'OlFooter' = '@edmicro/olkit/footer'
    'OlGallery' = '@edmicro/olkit/gallery'
    'OlGalleryItem' = '@edmicro/olkit/gallery'
    
    'OlListGroup' = '@edmicro/olkit/list-group'
    'OlListGroupItem' = '@edmicro/olkit/list-group'
    
    'OlNavbar' = '@edmicro/olkit/navbar'
    'OlPagination' = '@edmicro/olkit/pagination'
    'OlPopover' = '@edmicro/olkit/popover'
    'OlProgress' = '@edmicro/olkit/progress'
    'OlRating' = '@edmicro/olkit/rating'
    
    'OlResizable' = '@edmicro/olkit/resizable'
    'OlScrollArea' = '@edmicro/olkit/scroll-area'
    'OlScrollspy' = '@edmicro/olkit/scrollspy'
    
    'OlSidebar' = '@edmicro/olkit/sidebar'
    'OlStepper' = '@edmicro/olkit/stepper'
    'OlStepperItem' = '@edmicro/olkit/stepper'
    
    'OlTabs' = '@edmicro/olkit/tabs'
    'OlTabsItem' = '@edmicro/olkit/tabs'
    
    'OlTimeline' = '@edmicro/olkit/timeline'
    'OlTimelineItem' = '@edmicro/olkit/timeline'
    
    'OlToast' = '@edmicro/olkit/toast'
    'OlToastService' = '@edmicro/olkit/toast'
    
    'OlChart' = '@edmicro/olkit/chart'
    'OlChatBubble' = '@edmicro/olkit/chat-bubble'
    'OlMenubar' = '@edmicro/olkit/menubar'
    'OlAlertDialog' = '@edmicro/olkit/alert-dialog'
    'OlAppHeader' = '@edmicro/olkit/app-header'
    'OlAppNav' = '@edmicro/olkit/app-nav'
    'OlBottomNav' = '@edmicro/olkit/bottom-nav'
    'OlImagePreview' = '@edmicro/olkit/image-preview'
    'OlCommand' = '@edmicro/olkit/command'
    
    # Complex components
    'OlDatepicker' = '@edmicro/olkit/datepicker'
    'OlDropdown' = '@edmicro/olkit/dropdown'
    'OlSpeedDial' = '@edmicro/olkit/speed-dial'
    
    # Form components
    'OlInput' = '@edmicro/olkit/forms-input'
    'OlCheckbox' = '@edmicro/olkit/forms-checkbox'
    'OlRadio' = '@edmicro/olkit/forms-radio'
    'OlSelect' = '@edmicro/olkit/forms-select'
    'OlToggle' = '@edmicro/olkit/forms-toggle'
    'OlTextarea' = '@edmicro/olkit/forms-textarea'
    'OlAutocomplete' = '@edmicro/olkit/forms-autocomplete'
    'OlTimepicker' = '@edmicro/olkit/forms-timepicker'
    'OlTagInput' = '@edmicro/olkit/forms-tag-input'
    'OlRange' = '@edmicro/olkit/forms-range'
    'OlSegmented' = '@edmicro/olkit/forms-segmented'
    'OlOtpInput' = '@edmicro/olkit/forms-otp-input'
    'OlRichTextEditor' = '@edmicro/olkit/forms-rich-text-editor'
    'OlFileUpload' = '@edmicro/olkit/forms-file-upload'
    'OlFileInput' = '@edmicro/olkit/forms-file-input'
    'OlLabel' = '@edmicro/olkit/forms-label'
    'OlHelper' = '@edmicro/olkit/forms-helper'
    'OlCheckboxRadioForm' = '@edmicro/olkit/forms-checkbox-radio-form'
    'OlCheckboxRadioGroup' = '@edmicro/olkit/forms-checkbox-radio-group'
    'OlToggleGroup' = '@edmicro/olkit/forms-toggle-group'
    'OlToggleInput' = '@edmicro/olkit/forms-toggle-input'
    'OlInputCounter' = '@edmicro/olkit/forms-input-counter'
    
    # Services from core
    'OlPositioningService' = '@edmicro/olkit/core'
    'OlFocusTrapService' = '@edmicro/olkit/core'
    'OlOverlayContainerService' = '@edmicro/olkit/core'
    'stripDiacritics' = '@edmicro/olkit/core'
}

# Tìm tất cả file TypeScript có import @edmicro/olkit
$files = Get-ChildItem -Path "d:\EDMICRO\ONLUYEN-V4\olkit-source\src" -Filter "*.ts" -Recurse | 
    Where-Object { (Get-Content $_.FullName -Raw) -match "from\s+['""]@edmicro/olkit['""]" }

Write-Host "Tìm thấy $($files.Count) file cần cập nhật..."

foreach ($file in $files) {
    Write-Host "`nĐang xử lý: $($file.FullName)"
    
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Tìm tất cả import statements từ @edmicro/olkit
    $pattern = "import\s+\{([^}]+)\}\s+from\s+['""]@edmicro/olkit['""]"
    $matches = [regex]::Matches($content, $pattern)
    
    foreach ($match in $matches) {
        $importStatement = $match.Value
        $importedItems = $match.Groups[1].Value
        
        # Parse danh sách imports
        $items = $importedItems -split ',' | ForEach-Object { $_.Trim() }
        
        # Nhóm theo entry point
        $grouped = @{}
        foreach ($item in $items) {
            # Bỏ alias (as something)
            $cleanItem = ($item -split '\s+as\s+')[0].Trim()
            
            if ($componentMap.ContainsKey($cleanItem)) {
                $entryPoint = $componentMap[$cleanItem]
                if (-not $grouped.ContainsKey($entryPoint)) {
                    $grouped[$entryPoint] = @()
                }
                $grouped[$entryPoint] += $item
            } else {
                Write-Host "  [WARNING] Khong tim thay mapping cho: $cleanItem" -ForegroundColor Yellow
            }
        }
        
        # Tạo import statements mới
        $newImports = @()
        foreach ($entryPoint in $grouped.Keys | Sort-Object) {
            $itemList = $grouped[$entryPoint] -join ', '
            $newImports += "import { $itemList } from '$entryPoint'"
        }
        
        # Thay thế
        if ($newImports.Count -gt 0) {
            $replacement = $newImports -join "`n"
            $content = $content.Replace($importStatement, $replacement)
            Write-Host "  [OK] Thay the thanh cong" -ForegroundColor Green
        }
    }
    
    # Ghi lại file nếu có thay đổi
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "  [SAVED] Da luu file" -ForegroundColor Cyan
    }
}

Write-Host "`n[DONE] Hoan thanh! Da cap nhat $($files.Count) file." -ForegroundColor Green
