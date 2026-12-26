@echo off
setlocal
cd /d "%~dp0"
set GOOS=windows
set GOARCH=amd64
go build -buildvcs=false -trimpath -ldflags="-H windowsgui -s -w" -o PocketDesk-v1.0.exe .
if errorlevel 1 goto failed
echo Created PocketDesk-v1.0.exe
pause
exit /b 0
:failed
echo Build failed. Check that Go 1.24.4 or newer is on PATH and that dependencies are available.
pause
exit /b 1
