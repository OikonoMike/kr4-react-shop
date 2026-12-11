@echo off
chcp 65001 >nul
cd /d "%~dp0go"
set "GOEXE="
where go >nul 2>nul && set "GOEXE=go"
if not defined GOEXE if exist "C:\Program Files\Go\bin\go.exe" set "GOEXE=C:\Program Files\Go\bin\go.exe"
if not defined GOEXE if exist "%USERPROFILE%\go-sdk\go\bin\go.exe" set "GOEXE=%USERPROFILE%\go-sdk\go\bin\go.exe"
if not defined GOEXE (
  echo Go not found. Install Go: https://go.dev/dl/
  pause
  exit /b 1
)
echo Starting API on http://localhost:8080
"%GOEXE%" run .
pause