$htmlFiles = Get-ChildItem -Path "src/app/modules/docs" -Filter "*.html" -Recurse | Sort-Object FullName

$results = @()

foreach ($file in $htmlFiles) {
    $content = Get-Content $file.FullName -Raw
    
    # Tìm tất cả icon references
    $icons = @()
    
    # Pattern 1: name="icon_name"
    $pattern1 = 'name="([^"]+)"'
    $matches1 = [regex]::Matches($content, $pattern1)
    foreach ($match in $matches1) {
        $icon = $match.Groups[1].Value
        if ($icon -and $icon -notin $icons) {
            $icons += $icon
        }
    }
    
    # Pattern 2: icon="icon_name"
    $pattern2 = 'icon="([^"]+)"'
    $matches2 = [regex]::Matches($content, $pattern2)
    foreach ($match in $matches2) {
        $icon = $match.Groups[1].Value
        if ($icon -and $icon -notin $icons) {
            $icons += $icon
        }
    }
    
    # Pattern 3: [icon]="'icon_name'"
    $pattern3 = '\[icon\]="''([^'']+)''"'
    $matches3 = [regex]::Matches($content, $pattern3)
    foreach ($match in $matches3) {
        $icon = $match.Groups[1].Value
        if ($icon -and $icon -notin $icons) {
            $icons += $icon
        }
    }
    
    if ($icons.Count -gt 0) {
        $componentName = [System.IO.Path]::GetFileNameWithoutExtension($file.Name) -replace '\.component$', ''
        $componentDir = $file.DirectoryName
        
        $results += [PSCustomObject]@{
            Component = $componentName
            ComponentDir = $componentDir
            HtmlFile = $file.FullName
            Icons = $icons | Sort-Object
            IconCount = $icons.Count
        }
    }
}

$results | Format-Table -AutoSize -Wrap
$results | ConvertTo-Json | Out-File -FilePath "icon_scan_results.json" -Encoding UTF8

Write-Host "`nTotal components with icons: $($results.Count)"
Write-Host "Total icons found: $($results | Measure-Object -Property IconCount -Sum | Select-Object -ExpandProperty Sum)"
