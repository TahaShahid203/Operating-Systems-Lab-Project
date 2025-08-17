@echo off
echo Building OS Lab Learning Platform for production...
echo.

REM Set production environment
set NODE_ENV=production

echo Building frontend...
npx vite build --config vite.config.windows.ts
if errorlevel 1 (
    echo ERROR: Frontend build failed!
    pause
    exit /b 1
)

echo Building backend...
npx esbuild server/index.standalone.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --outfile=dist/index.js
if errorlevel 1 (
    echo ERROR: Backend build failed!
    pause
    exit /b 1
)

echo.
echo Build completed successfully!
echo Run "start-production.bat" to start the production server.
echo.
pause