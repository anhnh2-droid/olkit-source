@echo off
chcp 65001 > nul

node -e "const fs = require('fs'); const p = './projects/olkit/package.json'; const pkg = JSON.parse(fs.readFileSync(p, 'utf8')); const parts = pkg.version.split('.'); parts[2] = parseInt(parts[2] || 0) + 1; pkg.version = parts.join('.'); fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n'); console.log('📦 Auto-bumped version to: ' + pkg.version);"

if exist "dist\olkit" rmdir /s /q "dist\olkit"
if not exist "projects\olkit\src\lib" mkdir "projects\olkit\src\lib"
xcopy /E /I /Y "src\app\components\*" "projects\olkit\src\lib\" > nul

where bun >nul 2>nul
if %errorlevel% equ 0 (
    call bun run build:lib
) else (
    call npm run build:lib
)
if %errorlevel% neq 0 exit /b %errorlevel%

where bun >nul 2>nul
if %errorlevel% equ 0 (
    call bun x @tailwindcss/cli -i src/styles.css -o dist/olkit/olkit.css --minify
) else (
    call npx @tailwindcss/cli -i src/styles.css -o dist/olkit/olkit.css --minify
)
if %errorlevel% neq 0 exit /b %errorlevel%

copy /Y "projects\olkit\README.md" "dist\olkit\README.md" > nul
copy /Y "LICENSE" "dist\olkit\LICENSE" > nul
copy /Y "THIRD-PARTY-NOTICES" "dist\olkit\THIRD-PARTY-NOTICES" > nul
xcopy /E /I /Y "LICENSES" "dist\olkit\LICENSES\" > nul

for /f "tokens=*" %%a in ('node -p "require('./projects/olkit/package.json').version"') do set VERSION=%%a

echo Version: %VERSION% > "dist\olkit\version.txt"
echo Build Time: %date% %time% >> "dist\olkit\version.txt"

echo Publishing @edmicro/olkit v%VERSION% to NPM Registry...
cd dist\olkit
call npm publish --access public
cd ..\..

echo Successfully built and published @edmicro/olkit v%VERSION% to NPM!
