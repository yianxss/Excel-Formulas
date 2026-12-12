@echo off
chcp 65001 >nul
cd /d "%~dp0"
git rev-parse --abbrev-ref HEAD >nul 2>nul
if errorlevel 1 (
  echo [错误] 当前文件夹还不是 git 仓库。
  echo        首次使用请按 README 第六节「免费同步与托管」做初始化。
  pause
  exit /b 1
)
git add -A
git diff --cached --quiet
if %errorlevel%==0 (
  echo [提示] 没有需要提交的改动。
  pause
  exit /b 0
)
git commit -m "update formulas"
git push
if errorlevel 1 (
  echo [错误] 推送失败，请检查远程地址与账号凭据。
  pause
  exit /b 1
)
echo [完成] 已同步到 Gitee。
pause
