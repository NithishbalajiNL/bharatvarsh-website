@echo off
title Bharatvarsh - deploy to Vercel
cd /d "%~dp0"
echo ==================================================
echo   Publishing the Bharatvarsh website to Vercel
echo ==================================================
echo.
echo If asked to log in, a browser page opens. Approve it there.
echo.
call npx --yes vercel@latest deploy --prod --yes
echo.
echo ==================================================
echo   Done. The "Production" link above is your live site.
echo ==================================================
pause
