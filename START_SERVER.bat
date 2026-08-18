@echo off
title BEM Algerie Local Server
cd /d D:\bem-algerie
echo.
echo ==========================================
echo   BEM Algerie - Local Server
echo ==========================================
echo.
echo Opening http://localhost:8000
echo.
start "" http://localhost:8000
py -m http.server 8000
if errorlevel 1 python -m http.server 8000
pause
