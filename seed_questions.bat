@echo off
cd /d "%~dp0backend"
echo ===================================================
echo   Seeding Questions & RAG Knowledge Base (MongoDB)
echo ===================================================
npm run seed
pause
