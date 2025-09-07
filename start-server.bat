@echo off
echo Starting local development server...
echo.
echo Open your browser and go to:
echo http://localhost:8000
echo.
echo To test Firebase connection, go to:
echo http://localhost:8000/test-firebase.html
echo.
echo Press Ctrl+C to stop the server
echo.
python -m http.server 8000
pause