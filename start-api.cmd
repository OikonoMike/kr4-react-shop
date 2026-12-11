@echo off
chcp 65001 >nul
cd /d "%~dp0go"
set "GOBIN=C:\Users\user\go-sdk\go\bin\go.exe"
if exist "%GOBIN%" (
  "%GOBIN%" run .
) else (
  go run .
)
pause