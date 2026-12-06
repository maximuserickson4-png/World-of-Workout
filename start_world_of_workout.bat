@echo off
title World of Workout - Local Server
cd /d "%~dp0"
echo ============================================
echo   Starting World of Workout on localhost:8420
echo   Keep this window open while playing.
echo   To open on your phone on the same Wi-Fi,
echo   use your PC's local IP address on port 8420.
echo ============================================
start "" "http://localhost:8420"
python -m http.server 8420 --bind 0.0.0.0
pause
