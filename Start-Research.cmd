@echo off
setlocal
cd /d "%~dp0"
if not defined VALUATION_REPO set "VALUATION_REPO=%~dp0..\company-valuation-implied-expectations"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run this local research desk.
  pause
  exit /b 1
)
set "BUILD_VALUATION="
set "BUILD_POOL="
if not exist "%VALUATION_REPO%\dist\index.html" set "BUILD_VALUATION=1"
if not exist "%VALUATION_REPO%\dist\assets\RollingPage-*.js" set "BUILD_VALUATION=1"
if not exist "dist\index.html" set "BUILD_POOL=1"
if not exist "dist\assets\RollingPage-*.js" set "BUILD_POOL=1"
if defined BUILD_VALUATION (
  pushd "%VALUATION_REPO%" || goto failed
  call npm.cmd run build
  if errorlevel 1 goto failed
  popd
)
if defined BUILD_POOL (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
node scripts/open-research.mjs
if errorlevel 1 goto failed
exit /b 0
:failed
echo Could not open both builds. See docs\rolling-study.md for setup.
pause
exit /b 1
