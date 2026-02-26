@echo off
echo.
echo 🌸 MindBloom Setup ^& Launch
echo ===========================
echo.

REM Check Python
python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ERROR: Python not found. Install from https://python.org
    pause
    exit /b 1
)

REM Check Node
node --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)

echo Found Python and Node.js!

REM Setup Backend
echo.
echo Setting up Backend...
cd backend

IF NOT EXIST "venv" (
    python -m venv venv
)

call venv\Scripts\activate.bat
pip install -r requirements.txt -q

echo Starting Backend on http://localhost:8000...
start "MindBloom Backend" cmd /k "venv\Scripts\activate && uvicorn main:app --reload --port 8000"

cd ..

REM Setup Frontend
echo.
echo Setting up Frontend...
cd frontend
call npm install

echo.
echo =========================================
echo   App: http://localhost:5173
echo   API: http://localhost:8000/docs
echo =========================================
echo.

npm run dev

pause
