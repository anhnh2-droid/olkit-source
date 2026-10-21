# Advanced script to normalize icon names in both HTML and TS files
$iconMappings = @{
    # Colon-kebab to snake_case (solar, lucide, mynaui prefix)
    'solar:close-circle-linear' = 'solar_close_circle_linear'
    'solar:alt-arrow-left-linear' = 'solar_alt_arrow_left_linear'
    'solar:alt-arrow-right-linear' = 'solar_alt_arrow_right_linear'
    'solar:palette-2-linear' = 'solar_palette_2_linear'
    'solar:fire-bold-duotone' = 'solar_fire_bold_duotone'
    'solar:bell-bold-duotone' = 'solar_bell_bold_duotone'
    'solar:database_linear' = 'solar_database_linear'
    'solar:database-linear' = 'solar_database_linear'
    'solar:microphone_linear' = 'solar_microphone_linear'
    'solar:phone_linear' = 'solar_phone_linear'
    'solar:shuffle_linear' = 'solar_shuffle_linear'
    'solar:filter-bold-duotone' = 'solar_filter_bold_duotone'
    'solar:sort-vertical-bold-duotone' = 'solar_sort_vertical_bold_duotone'
    'solar:lightbulb-bold' = 'solar_lightbulb_bold'
    'solar:clock-circle-bold' = 'solar_clock_circle_bold'
    'solar:danger-triangle-bold' = 'solar_danger_triangle_bold'
    'solar:magic_wand_2_bold_duotone' = 'solar_magic_wand_2_bold_duotone'
    'solar:download_minimalistic_linear' = 'solar_download_minimalistic_linear'
    'solar:lock_keyhole_minimalistic_linear' = 'solar_lock_keyhole_minimalistic_linear'
    'solar:copy_linear' = 'solar_copy_linear'
    'solar:arrow_left_linear' = 'solar_arrow_left_linear'
    'solar:clock_circle_bold' = 'solar_clock_circle_bold'
    'solar:arrow_right_up_linear' = 'solar_arrow_right_up_linear'
    'solar:sort_vertical_linear' = 'solar_sort_vertical_linear'
    'solar:clock_circle_linear' = 'solar_clock_circle_linear'
    'solar:arrow_right_linear' = 'solar_arrow_right_linear'
    'solar:play-circle-bold' = 'solar_play_circle_bold'
    'solar:magnifier_linear' = 'solar_magnifier_linear'
    'solar:refresh_linear' = 'solar_refresh_linear'
    'solar:chat_round_dots_linear' = 'solar_chat_round_dots_linear'
    'solar:alt_arrow_left_linear' = 'solar_alt_arrow_left_linear'
    'solar:alt_arrow_right_linear' = 'solar_alt_arrow_right_linear'
    'solar:refresh_bold_duotone' = 'solar_refresh_bold_duotone'
    'solar:calendar-mark-linear' = 'solar_calendar_mark_linear'
    'solar:users-group-rounded-linear' = 'solar_users_group_rounded_linear'
    'solar:medal_ribbon_star_bold' = 'solar_medal_ribbon_star_bold'
    'mynaui:fire' = 'mynaui_fire'
    'mynaui:calendar' = 'mynaui_calendar'
    'mynaui:chevron-right' = 'mynaui_chevron_right'
    'mynaui:chevron-down' = 'mynaui_chevron_down'
    'mynaui:arrow-right' = 'mynaui_arrow_right'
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
    'lucide:info' = 'lucide_info'
    'lucide:copy' = 'lucide_copy'
    'solar_medal_ribbon_star_bold' = 'solar_medal_ribbon_star_bold'
    'mynaui_fire' = 'mynaui_fire'
    'mynaui_calendar' = 'mynaui_calendar'
    'solar_magnifier_linear' = 'solar_magnifier_linear'
    'solar_download_minimalistic_linear' = 'solar_download_minimalistic_linear'
    'solar_lock_keyhole_minimalistic_linear' = 'solar_lock_keyhole_minimalistic_linear'
    'solar_copy_linear' = 'solar_copy_linear'
    'refresh' = 'refresh_cw'
    'menu_dots' = 'more_vert'
    'code-file' = 'code'
    'code_file' = 'code'
    'file' = 'file_text'
    'sun' = 'sun'
    'moon' = 'moon'
    'layers' = 'layers'
    'magnifier' = 'search'
    'palette' = 'palette'
    'close_circle' = 'close_circle_filled'
    'check-circle' = 'check_circle'
    'close-circle' = 'close_circle'
    'check' = 'check_circle_filled'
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
    'info' = 'info'
    'chat_round' = 'message_circle'
    'photo' = 'image'
    'check_circle' = 'check_circle_filled'
    'maximize' = 'maximize_2'
    'video' = 'video'
    'file_smile' = 'smile'
    'forward' = 'skip_forward'
    'arrow_up' = 'arrow_up'
    'school-year' = 'school_year'
    'lucide_copy' = 'lucide_copy'
    'lucide_wallet' = 'lucide_wallet'
    'lucide_plus' = 'lucide_plus'
    'lucide_cog' = 'lucide_settings'
    'lucide_clock' = 'lucide_clock'
    'lucide_users' = 'lucide_users'
    'lucide_list' = 'lucide_list'
    'lucide_file_text' = 'lucide_file_text'
    'lucide_info' = 'lucide_info'
    'lucide_chevron_down' = 'lucide_chevron_down'
    'lucide_chevron_left' = 'lucide_chevron_left'
    'lucide_chevron_right' = 'lucide_chevron_right'
}

# Remove duplicates
$uniqueMappings = @{}
foreach ($key in $iconMappings.Keys) {
    if (-not $uniqueMappings.ContainsKey($key)) {
        $uniqueMappings[$key] = $iconMappings[$key]
    }
}

# Get all HTML and TS files
$allFiles = Get-ChildItem -Path "src\app" -Include "*.html","*.ts" -Recurse | Where-Object {$_.FullName -notmatch 'node_modules|\.spec\.ts'}

$totalChanges = 0
$changedFiles = @()

foreach ($file in $allFiles) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    foreach ($old in $uniqueMappings.Keys) {
        $new = $uniqueMappings[$old]
        if ($old -ne $new) {
            # More precise regex to handle various formats
            $content = $content -replace "name=""$([System.Text.RegularExpressions.Regex]::Escape($old))""", "name=""$new"""
            $content = $content -replace "name='$([System.Text.RegularExpressions.Regex]::Escape($old))'", "name='$new'"
            $content = $content -replace "name=`"$([System.Text.RegularExpressions.Regex]::Escape($old))`"", "name=`"$new`""
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content
        $totalChanges++
        $changedFiles += $file.Name
    }
}

Write-Host "Total files updated: $totalChanges"
$changedFiles | ForEach-Object { Write-Host "  - $_" }
