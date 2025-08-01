@echo off
echo ========================================
echo BlogifyX Git Repository Setup
echo ========================================

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo Error: Git is not installed or not in PATH
    echo Please install Git from https://git-scm.com/
    pause
    exit /b 1
)

REM Initialize git repository (if not already done)
if not exist .git (
    echo Initializing Git repository...
    git init
) else (
    echo Git repository already exists
)

REM Add all files
echo Adding files to Git...
git add .

REM Check if there are changes to commit
git diff --cached --quiet
if errorlevel 1 (
    echo Committing changes...
    git commit -m "Initial commit: BlogifyX React Native blogging app setup"
) else (
    echo No changes to commit
)

REM Ask for remote repository URL
echo.
echo ========================================
echo Remote Repository Setup
echo ========================================
echo Please provide your remote repository URL:
echo Examples:
echo   HTTPS: https://github.com/username/BlogifyX.git
echo   SSH:   git@github.com:username/BlogifyX.git
echo.
set /p REMOTE_URL="Enter repository URL (or press Enter to skip): "

if not "%REMOTE_URL%"=="" (
    echo Adding remote origin...
    git remote add origin "%REMOTE_URL%"
    
    echo Pushing to remote repository...
    git push -u origin main
    
    if errorlevel 1 (
        echo Warning: Push failed. You may need to:
        echo 1. Create the repository on GitHub/GitLab first
        echo 2. Check your authentication
        echo 3. Try: git push -u origin main --force
    ) else (
        echo Successfully pushed to remote repository!
    )
) else (
    echo Skipping remote setup. You can add it later with:
    echo git remote add origin YOUR_REPOSITORY_URL
    echo git push -u origin main
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo Your BlogifyX project is now ready for development.
echo Next steps:
echo 1. Install dependencies: npm install
echo 2. Set up environment variables (copy env.example to .env)
echo 3. Configure Firebase and Stripe
echo 4. Run the app: npm start
echo.
pause 