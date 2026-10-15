@echo off
chcp 65001 > nul

echo ===================================================
echo   Build va Publish @edmicro/olkit (Windows Batch)
echo ===================================================

powershell -ExecutionPolicy Bypass -File .\build.ps1 %*
if %errorlevel% neq 0 (
    echo [ERROR] Qua trinh build that bai!
    exit /b %errorlevel%
)

echo Hoan tat!
