# Script to normalize icon names and add providers to components
$iconMappings = @{
    # Kebab-case to snake_case conversions
    'check-circle' = 'check_circle'
    'close-circle' = 'close_circle'
    'check' = 'check_circle_filled'
    'refresh' = 'refresh_cw'
    'menu_dots' = 'more_vert'
    'code-file' = 'code'
    'file' = 'file_text'
    'sun' = 'sun'
    'moon' = 'moon'
    'lucide_info' = 'lucide_info'
    'lucide_copy' = 'lucide_copy'
    'layers' = 'layers'
    'magnifier' = 'search'
    'palette' = 'palette'
    'close_circle' = 'close_circle_filled'
    'alt-arrow-right' = 'arrow_right'
    'alt-arrow-left' = 'arrow_left'
    'arrow-right' = 'arrow_right'
    'arrow-left' = 'arrow_left'
    'home' = 'home'
    'bookmark' = 'bookmark'
    'user_circle' = 'user_circle'
    'file_text' = 'file_text'
    'audio' = 'volume_2'
    'info_circle' = 'info'
    'chat_round' = 'message_circle'
    'photo' = 'image'
    'check_circle' = 'check_circle_filled'
    'maximize' = 'maximize_2'
    'video' = 'video'
    'file_smile' = 'smile'
    'forward' = 'skip_forward'
    'lucide:chevron_right' = 'lucide_chevron_right'
    'lucide:chevron_left' = 'lucide_chevron_left'
    'lucide:chevron_down' = 'lucide_chevron_down'
    'lucide:wallet' = 'lucide_wallet'
    'lucide:plus' = 'lucide_plus'
    'lucide:cog' = 'lucide_settings'
    'lucide:clock' = 'lucide_clock'
    'lucide:users' = 'lucide_users'
    'lucide:list' = 'lucide_list'
    'lucide:file_text' = 'lucide_file_text'
    'solar:database_linear' = 'solar_database_linear'
    'solar:microphone_linear' = 'solar_microphone_linear'
    'solar:phone_linear' = 'solar_phone_linear'
    'solar:shuffle_linear' = 'solar_shuffle_linear'
    'solar_monitor_linear' = 'solar_monitor_linear'
    'arrow_up' = 'arrow_up'
    'code_file' = 'code'
}

# Find all HTML files
$htmlFiles = Get-ChildItem -Path "src\app" -Filter "*.html" -Recurse | Where-Object {$_.FullName -notmatch 'node_modules'}

$totalChanges = 0

foreach ($file in $htmlFiles) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    foreach ($old in $iconMappings.Keys) {
        $new = $iconMappings[$old]
        if ($old -ne $new) {
            # Replace name="old" with name="new"
            $content = $content -replace "name=""$old""", "name=""$new"""
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content
        $totalChanges++
        Write-Host "Updated: $($file.Name)"
    }
}

Write-Host "Total files updated: $totalChanges"
