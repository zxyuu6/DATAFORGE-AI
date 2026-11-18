@echo off
title DATAFORGE AI Platform Launcher
cd /d "%~dp0"
echo =======================================================
echo          DATAFORGE AI - PLATFORM LAUNCHER
echo =======================================================
echo Starting FastAPI Backend (Port 8000)...
start "DATAFORGE Backend" cmd /c "start-backend.bat"

echo Starting Next.js Frontend (Port 3000)...
start "DATAFORGE Frontend" cmd /c "start-frontend.bat"

echo.
echo Both servers are launching!
echo Frontend will be live at: http://localhost:3000
echo Backend API Docs at:     http://localhost:8000/api/v1/docs
echo.
pause
