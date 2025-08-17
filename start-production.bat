@echo off
echo Starting OS Lab Learning Platform in production mode...
echo.

REM Check if build exists
if not exist dist (
    echo ERROR: Build files not found!
    echo Please run "build.bat" first to build the application.
    echo.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and configure your database settings.
    echo.
    pause
    exit /b 1
)

REM Set production environment
set NODE_ENV=production

echo Starting production server on http://localhost:5000
echo.

node dist/index.js

pause