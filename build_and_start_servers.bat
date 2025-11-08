@echo off
setlocal enableextensions

REM Build backend and frontend, then start both servers.

REM Step 1: Backend - install deps and build
pushd backend
if not exist node_modules (
  echo Installing backend dependencies...
  call npm install || goto :backend_fail
)
echo Building backend...
call npm run build || goto :backend_fail
popd

REM Step 2: Frontend - install deps and build
pushd frontend
if not exist node_modules (
  echo Installing frontend dependencies...
  call npm install || goto :frontend_fail
)
echo Building frontend...
call npm run build || goto :frontend_fail
popd

REM Step 3: Start backend in a new window
echo Starting backend server...
start "ChefBI Backend" cmd /k "cd /d backend && npm start"

REM Step 4: Start frontend (vite preview) in a new window
echo Starting frontend (preview)...
start "ChefBI Frontend" cmd /k "cd /d frontend && npm run dev"

REM Step 5: Start Navegator
echo Starting website
start "" http://localhost:5173

echo All done. Two new windows were opened for backend and frontend.
goto :eof

:backend_fail
echo Backend build failed. Aborting.
exit /b 1

:frontend_fail
echo Frontend build failed. Aborting.
exit /b 1