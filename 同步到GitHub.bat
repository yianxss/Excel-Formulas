@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title 同步到 GitHub

echo ============================================
echo   一键推送更新到 GitHub
echo   仓库：yianxss/Excel-Formulas
echo ============================================
echo.

if not exist ".git" (
  echo [错误] 当前目录不是 git 仓库。
  echo         请先双击「一键推送GitHub.bat」完成首次推送。
  pause
  exit /b 1
)

git add -A
git diff --cached --quiet >nul 2>nul
if errorlevel 1 goto doCommit

echo [提示] 工作区没有改动，无需提交。
echo.
git log -1 --oneline
echo.
git status --short
goto done

:doCommit
set "MSG=更新 %date% %time%"
echo [1/2] 提交：%MSG%
git commit -m "%MSG%"
if errorlevel 1 goto fail

echo.
echo [2/2] 推送到 GitHub...
git push origin main
if errorlevel 1 goto pushfail

echo.
echo [完成] 已推送。
git log -1 --oneline
echo.
echo 线上地址：https://yianxss.github.io/Excel-Formulas/
echo （GitHub Pages 约 1 分钟后自动重新部署）
goto done

:fail
echo.
echo [错误] 提交失败。
goto done

:pushfail
echo.
echo [错误] 推送失败。常见原因：
echo   1. 网络不通，稍后重试；
echo   2. SSH 未配置，先双击「一键推送GitHub.bat」检查；
echo   3. 远端有新提交，先 git pull 再推。
echo.
echo 本地提交已保留，修好网络/SSH 后重新运行本脚本即可。

:done
echo.
pause
