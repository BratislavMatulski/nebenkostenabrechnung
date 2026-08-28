@echo off
setlocal enabledelayedexpansion

REM Nebenkostenabrechnung - Portable EXE Starter
REM Diese Datei startet die Anwendung im Standard-Browser

cd /d "%~dp0"

REM Suche nach Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python nicht gefunden! Bitte Python installieren.
    pause
    exit /b 1
)

REM Starte Flask Server im Hintergrund
start "" python main.py

REM Warte kurz bis Server startet
timeout /t 2 /nobreak

REM Öffne Browser
start http://127.0.0.1:5000

REM Halte Fenster offen
cmd /k