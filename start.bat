@echo off
title Bharatvarsh website
cd /d "%~dp0"

rem ---- 1. Make sure Node.js is installed ----
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Installing Node.js LTS with winget...
  echo Windows may ask for permission - click Yes.
  echo.
  where winget >nul 2>nul
  if errorlevel 1 (
    echo winget is not available on this PC.
    echo Please install Node.js LTS from https://nodejs.org and run start.bat again.
    pause
    exit /b 1
  )
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
)

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js was installed but this window cannot see it yet.
  echo Close this window and double-click start.bat again.
  pause
  exit /b 1
)
echo Using Node.js
node -v

rem ---- 2. Install project dependencies  ----
echo Checking project libraries...
call npm install --no-audit --no-fund

rem ---- 3. Start the site ----
start "" http://localhost:3000
rem npm run dev restarts the server automatically when server.js or .env changes
call npm run dev
pause
