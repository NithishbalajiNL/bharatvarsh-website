@echo off
title Bharatvarsh - developer setup
cd /d "%~dp0"
echo ==================================================
echo   Bharatvarsh website - developer setup
echo ==================================================
echo.

rem ---- Node.js ----
where node >nul 2>nul
if errorlevel 1 (
  echo [1/4] Installing Node.js LTS...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
) else (
  echo [1/4] Node.js already installed.
)

rem ---- Git ----
where git >> setup-log.txt 2>&1
if errorlevel 1 (
  echo [2/4] Installing Git...
  winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements
  set "PATH=%PATH%;%ProgramFiles%\Git\cmd"
) else (
  echo [2/4] Git already installed.
)

rem ---- VS Code extensions ----
echo [3/4] Installing VS Code extensions (log: setup-log.txt)...
set "CODE=%LOCALAPPDATA%\Programs\Microsoft VS Code\bin\code.cmd"
if not exist "%CODE%" set "CODE=code"
echo Using: %CODE% > setup-log.txt
for %%X in (esbenp.prettier-vscode dbaeumer.vscode-eslint usernamehw.errorlens formulahendry.auto-rename-tag christian-kohler.path-intellisense ecmel.vscode-html-css pranaygp.vscode-css-peek naumovs.color-highlight rangav.vscode-thunder-client mikestead.dotenv eamodio.gitlens streetsidesoftware.code-spell-checker EditorConfig.EditorConfig) do (
  echo   - %%X
  call "%CODE%" --install-extension %%X --force >> setup-log.txt 2>&1
)
call "%CODE%" --list-extensions >> setup-log.txt 2>&1

rem ---- Project libraries ----
echo [4/4] Installing project libraries...
call npm install >> setup-log.txt 2>&1

echo.
echo ==================================================
echo   Setup complete.
echo   Run the site:   npm run dev   (or double-click start.bat)
echo   Then open:      http://localhost:3000
echo ==================================================
pause
