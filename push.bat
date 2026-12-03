@echo off
title Bharatvarsh - push to GitHub
cd /d "%~dp0"
set "PATH=%ProgramFiles%\Git\cmd;%PATH%"
set "GIT_TERMINAL_PROMPT=1"
set "LOG=%~dp0push-log.txt"
echo ==== %date% %time% ==== > "%LOG%"

echo [1/5] Checking Git...
echo [1/5] git version >> "%LOG%"
git --version >> "%LOG%" 2>&1 || (echo Git not found. Restart the PC once and try again. & pause & exit /b 1)

echo [2/5] Preparing...
echo [2/5] config >> "%LOG%"
git config core.autocrlf false >> "%LOG%" 2>&1
git -c safe.directory=* status --short >> "%LOG%" 2>&1

echo [3/5] Linking to GitHub...
echo [3/5] remote >> "%LOG%"
git -c safe.directory=* remote remove origin >nul 2>&1
git -c safe.directory=* remote add origin https://github.com/NithishbalajiNL/bharatvarsh-website.git >> "%LOG%" 2>&1

echo [4/5] Saving changes...
echo [4/5] commit >> "%LOG%"
git -c safe.directory=* add -A >> "%LOG%" 2>&1
git -c safe.directory=* commit -m "Update website" >> "%LOG%" 2>&1

echo [5/5] Sending to GitHub - if a GitHub window opens, sign in...
echo [5/5] push >> "%LOG%"
rem Your laptop folder is the master copy, so it replaces what is on GitHub
git -c safe.directory=* push -u --force origin main >> "%LOG%" 2>&1
if errorlevel 1 (
  echo PUSH FAILED >> "%LOG%"
  echo.
  echo Push failed. Details:
  type "%LOG%"
) else (
  echo PUSH OK >> "%LOG%"
  echo.
  echo Done. Vercel will publish it at https://bharatvarshindia.vercel.app in about a minute.
)
pause
