# Script để quét các component TypeScript files và thêm providers cho icons
# Sử dụng untuk normalize icon names sang snake_case format

$projectRoot = "d:\EDMICRO\ONLUYEN-V4\olkit-source"
$targetDirs = @(
    "$projectRoot\src\app\common",
    "$projectRoot\src\app\modules\docs",
    "$projectRoot\src\app\shared",
    "$projectRoot\src\app\modules\onluyenv4\shared",
    "$projectRoot\src\app\layout",
    "$projectRoot\src\app\modules\onluyenv4\features\home"
)

# Icon mappings từ các collection
$iconMappings = @{
    # OLKIT collection
    'check_circle' = 'olkit'
    'close_circle' = 'olkit'
    'check_circle_filled' = 'olkit'
    'close_circle_filled' = 'olkit'
    'code' = 'olkit'
    'file_text' = 'olkit'
    'refresh_cw' = 'olkit'
    'more_vert' = 'olkit'
    'menu_dots' = 'olkit'
    'chevron_right' = 'olkit'
    'chevron_down' = 'olkit'
    'chevron_up' = 'olkit'
    'chevron_left' = 'olkit'
    'arrow_right' = 'olkit'
    'arrow_left' = 'olkit'
    'arrow_up' = 'olkit'
    'arrow_down' = 'olkit'
    'search' = 'olkit'
    'bell' = 'olkit'
    'settings' = 'olkit'
    'menu' = 'olkit'
    'x' = 'olkit'
    'edit' = 'olkit'
    'trash' = 'olkit'
    'download' = 'olkit'
    'upload' = 'olkit'
    'play' = 'olkit'
    'pause' = 'olkit'
    'stop' = 'olkit'
    
    # LUCIDE collection
    'lucide_copy' = 'lucide'
    'lucide_chevron_right' = 'lucide'
    'lucide_menu' = 'lucide'
    'lucide_x' = 'lucide'
    'lucide_bell' = 'lucide'
    'lucide_settings' = 'lucide'
    'lucide_search' = 'lucide'
    'lucide_edit' = 'lucide'
    'lucide_trash' = 'lucide'
    'lucide_download' = 'lucide'
    'lucide_upload' = 'lucide'
    'copy' = 'lucide'
    
    # SOLAR collection
    'solar_laptop_minimalistic_linear' = 'solar'
    'solar_tablet_linear' = 'solar'
    'solar_smartphone_linear' = 'solar'
}

# Function để extract icon names từ HTML template
function Get-IconsFromHtmlTemplate {
    param([string]$htmlPath)
    
    if (-not (Test-Path $htmlPath)) {
        return @()
    }
    
    $content = Get-Content $htmlPath -Raw
    $icons = @()
    
    # Match name="icon_name" pattern
    $pattern = 'name="([^"]+)"'
    $matches = [regex]::Matches($content, $pattern)
    
    foreach ($match in $matches) {
        $iconName = $match.Groups[1].Value
        if ($iconName -and $iconName -notin $icons) {
            $icons += $iconName
        }
    }
    
    return $icons | Sort-Object -Unique
}

# Function để extract icon names từ TypeScript (template strings)
function Get-IconsFromTypeScriptTemplate {
    param([string]$tsPath)
    
    if (-not (Test-Path $tsPath)) {
        return @()
    }
    
    $content = Get-Content $tsPath -Raw
    $icons = @()
    
    # Match name="icon_name", name='icon_name' patterns
    $pattern = 'name=[''"]([^''\"]+)[''"]'
    $matches = [regex]::Matches($content, $pattern)
    
    foreach ($match in $matches) {
        $iconName = $match.Groups[1].Value
        if ($iconName -and $iconName -notin $icons -and $iconName -notmatch '^\$') {
            $icons += $iconName
        }
    }
    
    return $icons | Sort-Object -Unique
}

# Function để map icon name đến collection
function Get-IconCollection {
    param([string]$iconName)
    
    # Direct mapping
    if ($iconMappings.ContainsKey($iconName)) {
        return $iconMappings[$iconName]
    }
    
    # Prefix check
    if ($iconName -match '^solar_') { return 'solar' }
    if ($iconName -match '^lucide_') { return 'lucide' }
    if ($iconName -match '^mynaui_') { return 'mynaui' }
    
    return 'olkit'  # Default
}

# Function để clean icon name (remove prefix if needed)
function Get-CleanIconName {
    param([string]$iconName)
    
    $collection = Get-IconCollection $iconName
    
    if ($collection -eq 'lucide' -and $iconName.StartsWith('lucide_')) {
        return $iconName.Substring(7)
    }
    if ($collection -eq 'solar' -and $iconName.StartsWith('solar_')) {
        return $iconName.Substring(6)
    }
    if ($collection -eq 'mynaui' -and $iconName.StartsWith('mynaui_')) {
        return $iconName.Substring(7)
    }
    
    return $iconName
}

# Function để generate import statement
function New-ImportStatement {
    param([string[]]$icons)
    
    $iconsByCollection = @{}
    
    foreach ($icon in $icons) {
        $collection = Get-IconCollection $icon
        $cleanName = Get-CleanIconName $icon
        
        if (-not $iconsByCollection.ContainsKey($collection)) {
            $iconsByCollection[$collection] = @()
        }
        
        $iconsByCollection[$collection] += $cleanName
    }
    
    $imports = @()
    
    foreach ($collection in $iconsByCollection.Keys | Sort-Object) {
        $names = ($iconsByCollection[$collection] | Sort-Object -Unique) -join ', '
        
        if ($collection -eq 'olkit') {
            $imports += "import { $names } from '@edmicro/olkit-icons/olkit';"
        }
        elseif ($collection -eq 'lucide') {
            # For lucide, may need to rename 'copy' to 'copy as lucide_copy' if needed
            $names = ($iconsByCollection[$collection] | Sort-Object -Unique | ForEach-Object {
                if ($_ -eq 'copy') { "$_ as lucide_copy" } else { $_ }
            }) -join ', '
            $imports += "import { $names } from '@edmicro/olkit-icons/lucide';"
        }
        elseif ($collection -eq 'solar') {
            $imports += "import { $names } from '@edmicro/olkit-icons/solar';"
        }
        elseif ($collection -eq 'mynaui') {
            $imports += "import { $names } from '@edmicro/olkit-icons/mynaui';"
        }
    }
    
    return $imports -join "`n"
}

# Function để generate providers statement
function New-ProvidersStatement {
    param([string[]]$icons)
    
    if ($icons.Count -eq 0) {
        return ""
    }
    
    $providers = @()
    $providers += "  providers: ["
    $providers += "    provideOlIcons({"
    
    foreach ($icon in ($icons | Sort-Object -Unique)) {
        $cleanName = Get-CleanIconName $icon
        $providers += "      $cleanName,"
    }
    
    $providers += "    }),"
    $providers += "  ],"
    
    return $providers -join "`n"
}

# Main processing
$filesProcessed = 0
$totalIcons = 0

foreach ($dir in $targetDirs) {
    if (-not (Test-Path $dir)) {
        Write-Host "⚠ Directory not found: $dir" -ForegroundColor Yellow
        continue
    }
    
    Write-Host "Processing: $dir" -ForegroundColor Cyan
    
    $tsFiles = Get-ChildItem -Path $dir -Filter "*.component.ts" -Recurse
    
    foreach ($tsFile in $tsFiles) {
        $htmlFile = $tsFile.FullName -replace '\.ts$', '.html'
        $tsContent = Get-Content $tsFile.FullName -Raw
        
        # Skip if already has providers
        if ($tsContent -match 'providers\s*:') {
            Write-Host "  ✓ $($tsFile.Name) - already has providers" -ForegroundColor Green
            continue
        }
        
        # Get icons from both HTML and TS
        $htmlIcons = Get-IconsFromHtmlTemplate -htmlPath $htmlFile
        $tsIcons = Get-IconsFromTypeScriptTemplate -tsPath $tsFile.FullName
        $allIcons = ($htmlIcons + $tsIcons) | Sort-Object -Unique
        
        if ($allIcons.Count -eq 0) {
            Write-Host "  - $($tsFile.Name) - no icons found"
            continue
        }
        
        Write-Host "  + $($tsFile.Name) - Found $($allIcons.Count) icons: $($allIcons -join ', ')" -ForegroundColor Yellow
        
        # Generate import and providers statements
        $importStatement = New-ImportStatement -icons $allIcons
        $providersStatement = New-ProvidersStatement -icons $allIcons
        
        # Check if provideOlIcons is imported
        if ($tsContent -notmatch 'provideOlIcons') {
            Write-Host "    → Missing provideOlIcons import" -ForegroundColor Red
        }
        
        Write-Host "    Import: $importStatement" -ForegroundColor Gray
        Write-Host "    Providers: $providersStatement" -ForegroundColor Gray
        
        $totalIcons += $allIcons.Count
        $filesProcessed++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Files to process: $filesProcessed" -ForegroundColor Green
Write-Host "  Total icons found: $totalIcons" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
