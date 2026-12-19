@echo off
chcp 65001 >nul
cd /d "%~dp0"
python mettre_a_jour.py
pause
