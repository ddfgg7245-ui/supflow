@echo off
cd /d "%~dp0"
if not exist "SupFlow.html" (
  echo Extrais tout le ZIP avant de lancer ce fichier.
  pause
  exit /b 1
)
set "NODE_BIN="
where node.exe >nul 2>nul
if not errorlevel 1 set "NODE_BIN=node"
if not defined NODE_BIN if exist "%LOCALAPPDATA%\Programs\nodejs-portable\node.exe" set "NODE_BIN=%LOCALAPPDATA%\Programs\nodejs-portable\node.exe"
if not defined NODE_BIN if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_BIN=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_BIN goto simple
"%NODE_BIN%" -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 goto simple
"%NODE_BIN%" serveur.mjs --ouvrir
if errorlevel 1 goto simple
exit /b
:simple
echo Ouverture du fichier autonome. Le serveur requiert Node.js 22 ou plus recent.
start "" "%~dp0SupFlow.html"
