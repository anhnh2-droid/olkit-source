# Fix all broken import paths in secondary entry points
# Comprehensive mapping for all identified patterns

$projectRoot = "d:\EDMICRO\ONLUYEN-V4\olkit-source\projects\olkit"

# Complete mapping of broken patterns
$fixes = @{
    # Duplicated/truncated component names
    "'@edmicro/olkit/avataravata'" = "'@edmicro/olkit/avatar'"
    "'@edmicro/olkit/badgebadg'" = "'@edmicro/olkit/badge'"
    "'@edmicro/olkit/breadcrumbbreadcrum'" = "'@edmicro/olkit/breadcrumb'"
    "'@edmicro/olkit/buttonbutto'" = "'@edmicro/olkit/button'"
    "'@edmicro/olkit/dropdowndropdow'" = "'@edmicro/olkit/dropdown'"
    "'@edmicro/olkit/emptyempt'" = "'@edmicro/olkit/empty'"
    "'@edmicro/olkit/logolog'" = "'@edmicro/olkit/logo'"
    "'@edmicro/olkit/modalmoda'" = "'@edmicro/olkit/modal'"
    "'@edmicro/olkit/spinnerspinne'" = "'@edmicro/olkit/spinner'"
    "'@edmicro/olkit/skeletonskeleto'" = "'@edmicro/olkit/skeleton'"
    "'@edmicro/olkit/tooltiptoolti'" = "'@edmicro/olkit/tooltip'"
    
    # Paths with .component suffix (wrong)
    "'@edmicro/olkit/forms-inputinput.component'" = "'@edmicro/olkit/forms-input'"
    "'@edmicro/olkit/forms-checkboxcheckbox.component'" = "'@edmicro/olkit/forms-checkbox'"
    "'@edmicro/olkit/dropdowndropdown-item.component'" = "'@edmicro/olkit/dropdown'"
    "'@edmicro/olkit/forms-sharedfield-frame.component'" = "'@edmicro/olkit/forms-shared'"
    "'@edmicro/olkit/forms-sharedfield-label.component'" = "'@edmicro/olkit/forms-shared'"
    
    # Core service/utils subdirectory paths (wrong - all should be just core)
    "'@edmicro/olkit/coreservices/overlay-container.service'" = "'@edmicro/olkit/core'"
    "'@edmicro/olkit/coreservices/focus-trap.service'" = "'@edmicro/olkit/core'"
    "'@edmicro/olkit/coreservices/positioning.service'" = "'@edmicro/olkit/core'"
    "'@edmicro/olkit/coreservices/overlay-position'" = "'@edmicro/olkit/core'"
    "'@edmicro/olkit/coretext/strip-diacritics'" = "'@edmicro/olkit/core'"
    
    # Forms-shared subdirectory paths (wrong - should be just forms-shared)
    "'@edmicro/olkit/forms-sharedfield-tokens'" = "'@edmicro/olkit/forms-shared'"
    
    # Missing forms- prefix
    "'@edmicro/olkit/file-upload'" = "'@edmicro/olkit/forms-file-upload'"
    
    # Form components needing forms- prefix
    "'@edmicro/olkit/helper'" = "'@edmicro/olkit/forms-helper'"
    "'@edmicro/olkit/label'" = "'@edmicro/olkit/forms-label'"
    "'@edmicro/olkit/toggle'" = "'@edmicro/olkit/forms-toggle'"
    
    # Wrong entry point
    "'@edmicro/olkit/utils'" = "'@edmicro/olkit/core'"
}

# REVERSE: Fix wrongly converted core → forms-shared
$reverseFixes = @{
    "'@edmicro/olkit/core'" = "'@edmicro/olkit/forms-shared'"
}

$filesUpdated = 0
$linesUpdated = 0

Get-ChildItem -Path $projectRoot -Recurse -Filter "*.ts" | ForEach-Object {
    $file = $_
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # First pass: apply normal fixes
    foreach ($broken in $fixes.Keys) {
        $correct = $fixes[$broken]
        if ($content -match [regex]::Escape($broken)) {
            $content = $content -replace [regex]::Escape($broken), $correct
        }
    }
    
    # Second pass: reverse fix for field components in forms-* directories
    if ($file.Directory.Parent.Name -eq 'forms-input' -or 
        $file.Directory.Parent.Name -eq 'forms-textarea' -or
        $file.Directory.Parent.Name -eq 'forms-select' -or
        $file.Directory.Parent.Name -eq 'forms-autocomplete' -or
        $file.Directory.Parent.Name -eq 'forms-tag-input' -or
        $file.Directory.Parent.Name -eq 'forms-timepicker') {
        
        # Fix field components: should be forms-shared not core
        $content = $content -replace "from '@edmicro/olkit/core';\r?\nimport \{ fieldLabelLayout", "from '@edmicro/olkit/forms-shared';`nimport { fieldLabelLayout"
        $content = $content -replace "FIELD_PADDING_END,\r?\n  FIELD_PADDING_START,\r?\n  type FloatingVariant,\r?\n\} from '@edmicro/olkit/core'", "FIELD_PADDING_END,`n  FIELD_PADDING_START,`n  type FloatingVariant,`n} from '@edmicro/olkit/forms-shared'"
        $content = $content -replace "OlFieldFrame \} from '@edmicro/olkit/core'", "OlFieldFrame } from '@edmicro/olkit/forms-shared'"
        $content = $content -replace "OlFieldLabel \} from '@edmicro/olkit/core'", "OlFieldLabel } from '@edmicro/olkit/forms-shared'"
    }
    
    if ($content -ne $originalContent) {
        $count = ($originalContent -split "`n").Count - ($content -split "`n" | Where-Object { $_ -eq ($originalContent -split "`n")[$_.ReadCount-1] }).Count
        if ($count -eq 0) { $count = 1 }
        $linesUpdated += $count
        Write-Host "Fixed imports in: $($file.Name)" -ForegroundColor Green
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $filesUpdated++
    }
}

Write-Host "`nSummary:" -ForegroundColor Cyan
Write-Host "Files updated: $filesUpdated" -ForegroundColor Yellow
Write-Host "Lines updated: ~$linesUpdated" -ForegroundColor Yellow
