@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
cd /d "%~dp0"
echo A
where git >nul 2>nul
echo B %errorlevel%
if not exist ".git" ( echo NOGIT & exit /b 1 )
echo C
for /f "delims=" %%r in ('git remote get-url origin 2^>nul') do set "REMOTE=%%r"
echo D [%REMOTE%]
git add -A
echo E
git diff --cached --quiet >nul 2>nul
echo F [%errorlevel%]
git diff --cached --name-only
echo G
for /f %%c in ('git diff --cached --name-only ^| find /c /v ""') do set "CHANGED=%%c"
echo H [%CHANGED%]
echo DONE
