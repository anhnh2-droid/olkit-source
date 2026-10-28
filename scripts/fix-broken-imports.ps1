# Fix các import bị lỗi với pattern cụ thể

$projectsPath = "d:\EDMICRO\ONLUYEN-V4\olkit-source\projects\olkit"

# Map các pattern sai -> đúng
$fixes = @{
    "from '@edmicro/olkit/avataravatar.component'" = "from '../avatar/avatar.component'"
    "from '@edmicro/olkit/badgebadge.component'" = "from '../badge/badge.component'"
    "from '@edmicro/olkit/breadcrumbbreadcrumb.component'" = "from '../breadcrumb/breadcrumb.component'"
    "from '@edmicro/olkit/breadcrumbbreadcrumb-item.component'" = "from '../breadcrumb/breadcrumb-item.component'"
    "from '@edmicro/olkit/buttonbutton.component'" = "from '../button/button.component'"
    "from '@edmicro/olkit/dropdowndropdown.component'" = "from '../dropdown/dropdown.component'"
    "from '@edmicro/olkit/emptyempty.component'" = "from '../empty/empty.component'"
    "from '@edmicro/olkit/logologo.component'" = "from '../logo/logo.component'"
    "from '@edmicro/olkit/modalmodal.component'" = "from '../modal/modal.component'"
    "from '@edmicro/olkit/skeletonskeleton.component'" = "from '../skeleton/skeleton.component'"
    "from '@edmicro/olkit/spinnerspinner.component'" = "from '../spinner/spinner.component'"
    "from '@edmicro/olkit/tooltiptooltip.directive'" = "from '../tooltip/tooltip.directive'"
}

$files = Get-ChildItem -Path $projectsPath -Filter "*.ts" -Recurse | 
    Where-Object { 
        $_.FullName -notmatch '\.spec\.ts$'
    }

Write-Host "Scanning $($files.Count) files..."

$fixedCount = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    foreach ($wrong in $fixes.Keys) {
        $correct = $fixes[$wrong]
        if ($content -match [regex]::Escape($wrong)) {
            $content = $content.Replace($wrong, $correct)
            Write-Host "  [FIX in $($file.Name)] $wrong -> $correct"
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $fixedCount++
    }
}

Write-Host "`n[DONE] Fixed $fixedCount files."
