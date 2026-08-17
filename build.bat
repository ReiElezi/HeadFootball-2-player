@echo off
REM ============================================================
REM  Ultimate Head Football - ndertuesi i skedarit te vetem
REM  Krijon UltimateHeadFootball.html: nje skedar i vetem qe
REM  permban gjithe lojen dhe hapet me dopio-klik kudo.
REM  Nevojitet Node.js VETEM ne kete kompjuter (jo te shoku).
REM ============================================================

cd /d "%~dp0"

where node >nul 2>nul
if not %errorlevel%==0 (
    echo   [X] Node.js nuk u gjet. Shkarkoje nga https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo.
echo   Duke ndertuar skedarin e vetem ...
echo.
node build.mjs

echo.
echo   Skedari UltimateHeadFootball.html eshte gati ne kete dosje.
echo   Dergoja shokut - e hap me dopio-klik, pa instaluar asgje.
echo.
pause
