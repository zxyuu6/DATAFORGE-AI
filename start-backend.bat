@echo off
title DATAFORGE AI - FastAPI Backend Engine
cd /d "%~dp0backend"
echo [DATAFORGE AI] Starting Backend Engine on http://localhost:8000 ...
python app/main.py
pause
