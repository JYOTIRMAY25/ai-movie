@echo off
REM Movie Recommendation System - Quick Launch Script
REM Navigate to project directory
cd /d "%~dp0"

echo.
echo ================================================
echo  🎬 Movie Recommendation System - Launcher
echo ================================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo ✓ Python found
echo.
echo Starting Streamlit application...
echo.
echo NOTE: The app will open in your browser at:
echo       http://localhost:8501
echo.
echo Press Ctrl+C to stop the server
echo.

REM Run Streamlit
python -m streamlit run app.py

pause
