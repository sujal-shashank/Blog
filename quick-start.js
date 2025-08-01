#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 BlogifyX Quick Start Setup\n');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkPrerequisites() {
  log('\n📋 Checking Prerequisites...', 'blue');
  
  const checks = [
    { name: 'Node.js', command: 'node --version', minVersion: '16.0.0' },
    { name: 'npm', command: 'npm --version' },
    { name: 'Expo CLI', command: 'npx expo --version' }
  ];
  
  let allPassed = true;
  
  checks.forEach(check => {
    try {
      const version = execSync(check.command, { encoding: 'utf8' }).trim();
      log(`✅ ${check.name}: ${version}`, 'green');
    } catch (error) {
      log(`❌ ${check.name}: Not installed`, 'red');
      allPassed = false;
    }
  });
  
  return allPassed;
}

function installDependencies() {
  log('\n📦 Installing Dependencies...', 'blue');
  
  try {
    execSync('npm install', { stdio: 'inherit' });
    log('✅ Dependencies installed successfully!', 'green');
    return true;
  } catch (error) {
    log('❌ Failed to install dependencies', 'red');
    return false;
  }
}

function checkConfigFiles() {
  log('\n🔧 Checking Configuration Files...', 'blue');
  
  const requiredFiles = [
    'config/firebaseConfig.js',
    'config/stripeConfig.js',
    '.env'
  ];
  
  const missingFiles = [];
  
  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      log(`✅ ${file} exists`, 'green');
    } else {
      log(`❌ ${file} missing`, 'red');
      missingFiles.push(file);
    }
  });
  
  return missingFiles;
}

function createEnvTemplate() {
  log('\n📝 Creating .env template...', 'blue');
  
  const envTemplate = `# Firebase Configuration
FIREBASE_API_KEY=your_firebase_api_key_here
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
FIREBASE_MEASUREMENT_ID=your_measurement_id

# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Optional: Push Notifications
EXPO_PUSH_TOKEN=your_expo_push_token
`;
  
  try {
    fs.writeFileSync('.env', envTemplate);
    log('✅ .env template created!', 'green');
    log('⚠️  Please update .env with your actual API keys', 'yellow');
    return true;
  } catch (error) {
    log('❌ Failed to create .env template', 'red');
    return false;
  }
}

function showNextSteps() {
  log('\n🎯 Next Steps:', 'bold');
  log('1. Set up Firebase project at https://console.firebase.google.com/', 'blue');
  log('2. Create Stripe account at https://dashboard.stripe.com/', 'blue');
  log('3. Update config/firebaseConfig.js with your Firebase config', 'blue');
  log('4. Update config/stripeConfig.js with your Stripe publishable key', 'blue');
  log('5. Update .env file with your API keys', 'blue');
  log('6. Run: npx expo start', 'green');
  log('7. Scan QR code with Expo Go app on your phone', 'green');
  
  log('\n📚 For detailed setup instructions, see SETUP.md', 'yellow');
}

function main() {
  log('Welcome to BlogifyX Setup!', 'bold');
  
  // Check prerequisites
  const prerequisitesOk = checkPrerequisites();
  if (!prerequisitesOk) {
    log('\n❌ Please install missing prerequisites before continuing', 'red');
    log('Run: npm install -g @expo/cli', 'yellow');
    process.exit(1);
  }
  
  // Install dependencies
  const depsOk = installDependencies();
  if (!depsOk) {
    log('\n❌ Failed to install dependencies', 'red');
    process.exit(1);
  }
  
  // Check config files
  const missingFiles = checkConfigFiles();
  
  // Create .env template if missing
  if (missingFiles.includes('.env')) {
    createEnvTemplate();
  }
  
  // Show next steps
  showNextSteps();
  
  log('\n🎉 Setup complete! Follow the next steps above to get started.', 'green');
}

// Run the setup
main(); 