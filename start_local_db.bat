@echo off
title Intervexa Local MongoDB Server
echo ========================================================
echo Starting Intervexa Local MongoDB Server...
echo ========================================================
if not exist "E:\Intervexa\backend\data\db" mkdir "E:\Intervexa\backend\data\db"
"C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "E:\Intervexa\backend\data\db" --port 27017
pause
