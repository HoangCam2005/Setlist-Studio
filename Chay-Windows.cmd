@echo off
cd /d "%~dp0"
where node >nul 2>&1 || goto missing
where npm.cmd >nul 2>&1 || goto missing
node -v
call npm.cmd -v
node -e "if(parseInt(process.versions.node) < 24) process.exit(1)" || goto missing
if not exist node_modules\.bin\vite.cmd call npm.cmd ci
if errorlevel 1 goto fail
call npm.cmd ls react react-dom --depth=0 || goto fail
call npm.cmd test || goto fail
call npm.cmd run dev -- --open
if errorlevel 1 goto fail
exit /b 0
:missing
echo Install Node.js 24 LTS from https://nodejs.org/ and reopen VS Code.
:fail
pause
exit /b 1
