@echo off
REM Iniciar Backend e Frontend
REM Abre 2 janelas diferentes

REM Janela 1: Backend
start "Backend ChefBI" cmd /k "cd /d C:\Users\Bruno\Desktop\ChefBI && npm start --prefix backend"

REM Aguardar 5 segundos
timeout /t 5 /nobreak

REM Janela 2: Frontend
start "Frontend ChefBI" cmd /k "cd /d C:\Users\Bruno\Desktop\ChefBI && npm run dev --prefix frontend"

REM Aguardar mais um pouco
timeout /t 3 /nobreak

REM Abrir navegador
start "" http://localhost:5173

echo.
echo ============================================
echo Backend: http://localhost:3000
echo Frontend: http://localhost:5173
echo ============================================

