@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=8765
echo ==============================================
echo   Excel Formula Library - Local Preview
echo   URL: http://127.0.0.1:%PORT%/index.html
echo ==============================================
where python >nul 2>nul
if %errorlevel%==0 goto :runserver
echo [WARN] Python not found, opening index.html directly.
echo        (file mode cannot auto-load data/formulas.json)
start "" "index.html"
pause
exit /b 0

:runserver
start "formula-lib-server" /min cmd /c "python -m http.server %PORT% --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/index.html"
echo Server started in a minimized window. Close that window to stop.
exit /b 0
