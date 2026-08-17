@echo off
REM ============================================================
REM  Ultimate Head Football - nises per Windows
REM  Ngre nje server lokal dhe hap lojen ne shfletuesin baze.
REM  Nevojitet Python 3 OSE Node.js (te pakten njeri prej tyre).
REM ============================================================

setlocal
set PORT=8123
cd /d "%~dp0"

echo.
echo   ULTIMATE HEAD FOOTBALL
echo   Duke nisur serverin lokal ne portin %PORT% ...
echo.

REM --- Provo Python ---
where python >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:%PORT%/index.html"
    python -m http.server %PORT%
    goto :end
)

REM --- Provo Python Launcher ---
where py >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:%PORT%/index.html"
    py -m http.server %PORT%
    goto :end
)

REM --- Provo Node.js ---
where npx >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:%PORT%/index.html"
    npx --yes http-server -p %PORT% -c-1
    goto :end
)

echo   [X] Nuk u gjet as Python as Node.js.
echo       Instalo njerin prej tyre:
echo         Python : https://www.python.org/downloads/
echo         Node   : https://nodejs.org/
echo.
pause

:end
endlocal
