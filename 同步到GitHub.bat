@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
cd /d "%~dp0"
title 同步到 GitHub

echo ============================================
echo   一键推送更新到 GitHub
echo   仓库：yianxss/Excel-Formulas
echo ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 git，请先安装 Git for Windows。
  pause
  exit /b 1
)
if not exist ".git" (
  echo [错误] 当前目录不是 git 仓库。
  echo         请先双击「一键推送GitHub.bat」完成首次推送。
  pause
  exit /b 1
)

for /f "delims=" %%r in ('git remote get-url origin 2^>nul') do set "REMOTE=%%r"
if "%REMOTE%"=="" (
  echo [错误] 未配置远程仓库 origin。
  pause
  exit /b 1
)

git add -A
git diff --cached --quiet >nul 2>nul
if not errorlevel 1 (
  echo [提示] 工作区没有改动，无需提交。
  echo.
  git log -1 --oneline
  echo.
  pause
  exit /b 0
)

for /f %%c in ('git diff --cached --name-only ^| find /c /v ""') do set "CHANGED=%%c"
for /f "usebackq delims=" %%t in (`powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd HH:mm'"`) do set "TS=%%t"
set "MSG=更新 %TS%（%CHANGED% 个文件）"

echo [1/3] 提交：%MSG%
git commit -m "%MSG%" >nul
if errorlevel 1 (
  echo [错误] 提交失败。
  pause
  exit /b 1
)

echo [2/3] 推送到 %REMOTE%
git push origin main
if errorlevel 1 (
  echo.
  echo [错误] 推送失败。常见原因：
  echo   1. 网络不通，稍后重试；
  echo   2. SSH 未配置，先双击「一键推送GitHub.bat」检查；
  echo   3. 远端有新提交，先 git pull 再推。
  pause
  exit /b 1
)

echo [3/3] 完成！
echo.
git log -1 --oneline
echo.
echo 线上地址：https://yianxss.github.io/Excel-Formulas/
echo （GitHub Pages 约 1 分钟后自动重新部署）
pause
