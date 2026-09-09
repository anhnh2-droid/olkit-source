<#
.SYNOPSIS
    Fix missing IconComponent imports in doc components

.DESCRIPTION
    Adds IconComponent import to all doc components that use ol-icon
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  FIX MISSING ICON IMPORTS" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

# List of files with ol-icon error
$filesWithError = @(
    'accordion-doc',
    'alerts-doc',
    'avatar-doc',
    'buttons-doc',
    'carousel-doc',
    'chart-doc',
    'gallery-doc',
    'jumbotron-doc',
    'modal-doc',
    'timeline-doc',
    'toast-doc',
    'tooltip-doc',
    'tree-doc'
)

$fixedCount = 0

foreach ($fileName in $filesWithError) {
    $tsFile = "src\app\modules\docs\$fileName\$fileName.component.ts"
    
    if (!(Test-Path $tsFile)) {
        Write-Host "⚠️  File not found: $tsFile" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content $tsFile -Raw
    
    # Check if IconComponent already imported
    if ($content -match 'IconComponent') {
        Write-Host "✓ $fileName - Already has IconComponent" -ForegroundColor Gray
        continue
    }
    
    # Find the imports from @edmicro/olkit
    if ($content -match "import \{([^\}]+)\} from '@edmicro/olkit';") {
        $existingImports = $matches[1]
        
        # Add IconComponent to imports
        $newImports = $existingImports.Trim() + ",`n  IconComponent"
        $content = $content -replace "import \{[^\}]+\} from '@edmicro/olkit';", "import {$newImports} from '@edmicro/olkit';"
        
        # Add to imports array in @Component
        if ($content -match "imports: \[([^\]]+)\]") {
            $componentImports = $matches[1]
            
            if ($componentImports -notmatch 'IconComponent') {
                $newComponentImports = $componentImports.Trim() + ",`n    IconComponent"
                $content = $content -replace "imports: \[[^\]]+\]", "imports: [$newComponentImports]"
            }
        }
        
        Set-Content -Path $tsFile -Value $content -NoNewline -Encoding UTF8
        Write-Host "✓ $fileName - Added IconComponent import" -ForegroundColor Green
        $fixedCount++
    }
    else {
        Write-Host "⚠️  $fileName - No @edmicro/olkit import found" -ForegroundColor Yellow
    }
}

Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  SUMMARY" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`nFiles fixed: $fixedCount / $($filesWithError.Count)" -ForegroundColor Green
Write-Host "`n" -NoNewline
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  FIX COMPLETE" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "`n"

return @{
    FilesFixed = $fixedCount
    TotalFiles = $filesWithError.Count
}
