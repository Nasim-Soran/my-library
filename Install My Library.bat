@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0library-assets\install.ps1"
if errorlevel 1 pause
