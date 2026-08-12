@echo off
:: ====================================================================
:: Buku Catatan Online — Server Stopper
:: ====================================================================
cd /d "%~dp0"

echo Menghentikan server background (PHP & Node)...
taskkill /F /IM php.exe /T 2>nul
taskkill /F /IM node.exe /T 2>nul

echo ✅ Server aplikasi berhasil dihentikan.
timeout /t 2 >nul
exit
