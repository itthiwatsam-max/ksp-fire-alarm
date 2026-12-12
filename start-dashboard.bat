@echo off
cd /d "%~dp0"
echo Starting KSP Fire Alarm Dashboard on http://localhost:5173 ...
start "" "http://localhost:5173"
npm.cmd run dev
