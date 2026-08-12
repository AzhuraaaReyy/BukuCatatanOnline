@echo off
:: ====================================================================
:: Buku Catatan Online — Desktop App Launcher (1-Klik)
:: ====================================================================
cd /d "%~dp0"

:: 1. Jalankan Backend Laravel (API Server) di Background (Silent)
netstat -ano | findstr :8000 >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process php -ArgumentList 'artisan serve --port=8000' -WorkingDirectory '%~dp0backend' -WindowStyle Hidden"
)

:: 2. Jalankan Frontend React (Vite Server) di Background (Silent)
netstat -ano | findstr :5173 >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process npm -ArgumentList 'run dev' -WorkingDirectory '%~dp0frontend' -WindowStyle Hidden"
    timeout /t 3 /nobreak >nul
)

:: 3. Buka Aplikasi dalam Jendela Desktop Mandiri (Standalone App Window)
set APP_URL=http://localhost:5173

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL%
) else if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL%
) else if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=%APP_URL%
) else if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" --app=%APP_URL%
) else (
    start %APP_URL%
)

exit
