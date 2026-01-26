@echo off
cd /d C:\stock-management-system
echo Building project...
call pnpm turbo build
echo Build completed with exit code %ERRORLEVEL%
