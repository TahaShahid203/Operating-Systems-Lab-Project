@echo off
echo Starting OS Lab Learning Platform...
echo.

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and configure your database settings.
    echo.
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies!
        pause
        exit /b 1
    )
)

REM Set development environment
set NODE_ENV=development

echo Starting development servers...
echo Backend will run on http://localhost:5000
echo Frontend will run on http://localhost:3000
echo.

REM Start both servers using concurrently
npx concurrently "npx tsx server/index.standalone.ts" "npx vite --config vite.config.windows.ts" --names "API,WEB" --prefix-colors "blue,green"

pause