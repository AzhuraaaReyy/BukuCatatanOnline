@echo off
:: ====================================================================
:: Buku Catatan Online — Background Launcher (1-Klik)
:: ====================================================================
cd /d "%~dp0"

:: 1. Jalankan Backend Laravel Server di Background
netstat -ano | findstr :8000 >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process php -ArgumentList 'artisan serve --port=8000' -WorkingDirectory '%~dp0backend' -WindowStyle Hidden"
)

:: 2. Jalankan Frontend React Server di Background
netstat -ano | findstr :5173 >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process npm -ArgumentList 'run dev' -WorkingDirectory '%~dp0frontend' -WindowStyle Hidden"
    timeout /t 3 /nobreak >nul
)

:: 3. Buka Aplikasi di Browser
start http://localhost:5173

exit
