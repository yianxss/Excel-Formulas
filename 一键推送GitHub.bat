@echo off
chcp 65001 >nul
echo ============================================
echo   Excel 公式库 - 一键推送到 GitHub
echo ============================================
echo.
echo 前提：
echo   1) 你已把本机 SSH 公钥添加到 GitHub 账号
echo      （公钥见桌面上「给GitHub的SSH公钥.txt」，注意公钥和密钥在一起）
echo   2) 你已在 GitHub 网页上建好一个空仓库（不要勾选 README/gitignore）
echo.
set /p REPO=请粘贴仓库 SSH 地址（如 git@github.com:yianxss/excel-formulas.git）:
if "%REPO%"=="" goto end
git remote remove origin 2>nul
git remote add origin %REPO%
git branch -M main
git push -u origin main
if errorlevel 1 (
  echo.
  echo 推送失败。常见原因：
  echo   - 公钥还没加到 GitHub（提示 Permission denied）
  echo   - 仓库地址写错，或仓库不是空的
  echo   把这段报错发给我即可。
) else (
  echo.
  echo 推送成功！打开 %REPO%
)
:end
pause
