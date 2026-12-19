@echo off
setlocal
pushd "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install Node.js LTS from https://nodejs.org and try again.
  pause
  exit /b 1
)
echo Installing project dependencies...
call npm ci
if errorlevel 1 (
  echo Installation failed. Check your Internet connection and the error above.
  pause
  exit /b 1
)
echo Open http://localhost:3000 in your browser. Keep this window open.
echo This uses a local test database in the .local-db folder, not the live site's data.
call npm run dev -- --local-db --port 3000
pause
