@echo off
chcp 65001 >nul
title Iran Water & Greenhouse Dashboard — داشبورد ایران آب و گلخانه
cd /d "D:\projects\iran-agri"

set PORT=8081
set URL=http://127.0.0.1:8081/

REM اگر سرور روی پورت در حال اجراست، دوباره بالا نیاور
netstat -ano | findstr /C:":%PORT% " | findstr LISTENING >nul
if %errorlevel%==0 (
    echo [OK] Server already running on port %PORT%
) else (
    echo [*] Starting dashboard server on port %PORT% ...
    start "iran-agri-server" /min cmd /c "python -m http.server %PORT% --bind 127.0.0.1"
    timeout /t 2 /nobreak >nul
)

start "" "%URL%"
echo [OK] Dashboard opened: %URL%
echo.
echo این پنجره را می‌توانید ببندید — سرور در پس‌زمینه می‌ماند.
timeout /t 4 >nul
