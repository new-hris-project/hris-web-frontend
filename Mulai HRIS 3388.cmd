@echo off
rem HRIS full-api 3388 (database hris_api on 3308). Keep this window open while using it.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy RemoteSigned -File "scripts\start-hris-api.ps1"
pause
