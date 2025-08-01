@echo off
echo Setting up Git repository for BlogifyX...

REM Initialize Git repository
git init

REM Add all files
git add .

REM Create initial commit
git commit -m "Initial commit: BlogifyX React Native blogging app setup"

REM Set up remote repository (replace with your actual repository URL)
echo.
echo Please enter your Git repository URL (e.g., https://github.com/username/blogifyx.git):
set /p REPO_URL=

REM Add remote origin
git remote add origin %REPO_URL%

REM Push to remote repository
git branch -M main
git push -u origin main

echo.
echo Git repository setup complete!
echo.
echo Next steps:
echo 1. Configure your Firebase project
echo 2. Set up your Stripe account
echo 3. Copy env.example to .env and fill in your configuration
echo 4. Run 'npm install' to install dependencies
echo 5. Run 'npx expo start' to start the development server
echo.
pause 