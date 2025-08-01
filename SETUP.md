# BlogifyX Setup Guide

This guide will walk you through setting up BlogifyX from scratch to a fully functional blogging application.

## 🚀 Quick Start Checklist

- [ ] Install dependencies
- [ ] Set up Firebase project
- [ ] Configure Stripe
- [ ] Set environment variables
- [ ] Test the application
- [ ] Deploy to app stores

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device
- Firebase account
- Stripe account

## 🔧 Step 1: Install Dependencies

```bash
# Install all project dependencies
npm install

# Install Expo CLI globally (if not already installed)
npm install -g @expo/cli
```

## 🔥 Step 2: Firebase Setup

### 2.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `blogifyx-app`
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2.2 Enable Authentication

1. In Firebase Console, go to "Authentication" → "Sign-in method"
2. Enable "Email/Password"
3. Enable "Google" (for OAuth)
4. Add your authorized domains

### 2.3 Create Firestore Database

1. Go to "Firestore Database" → "Create database"
2. Choose "Start in test mode" (we'll add security rules later)
3. Select a location close to your users
4. Click "Done"

### 2.4 Set up Storage

1. Go to "Storage" → "Get started"
2. Choose "Start in test mode"
3. Select a location
4. Click "Done"

### 2.5 Get Firebase Config

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" → "Web app"
4. Register app with name "BlogifyX Web"
5. Copy the config object

### 2.6 Update Firebase Config

Replace the content in `config/firebaseConfig.js` with your actual Firebase config:

```javascript
// config/firebaseConfig.js
export const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
  measurementId: "your-measurement-id"
};
```

## 💳 Step 3: Stripe Setup

### 3.1 Create Stripe Account

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign up for a new account
3. Complete account verification

### 3.2 Get API Keys

1. In Stripe Dashboard, go to "Developers" → "API keys"
2. Copy your "Publishable key" and "Secret key"
3. Keep these secure - never commit them to version control

### 3.3 Update Stripe Config

Replace the content in `config/stripeConfig.js`:

```javascript
// config/stripeConfig.js
export const stripeConfig = {
  publishableKey: 'pk_test_your_publishable_key_here',
  // Note: Secret key should only be used on the backend
};
```

## 🔐 Step 4: Environment Variables

Create a `.env` file in the root directory:

```bash
# .env
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
FIREBASE_MEASUREMENT_ID=your_measurement_id

STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Optional: For push notifications
EXPO_PUSH_TOKEN=your_expo_push_token
```

## 🏃‍♂️ Step 5: Test the Application

### 5.1 Start Development Server

```bash
# Start the Expo development server
npx expo start
```

### 5.2 Test on Device

1. Install Expo Go on your mobile device
2. Scan the QR code from the terminal
3. The app should load on your device

### 5.3 Test Core Features

- [ ] User registration and login
- [ ] Create a blog post
- [ ] Upload cover image
- [ ] View blog posts
- [ ] Like and comment on posts
- [ ] User profile management

## 🔒 Step 6: Security Rules

### 6.1 Firestore Security Rules

Go to Firestore Database → Rules and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null; // Other users can read basic profile
    }
    
    // Blogs
    match /blogs/{blogId} {
      allow read: if true; // Anyone can read published blogs
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
    
    // Comments
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
  }
}
```

### 6.2 Storage Security Rules

Go to Storage → Rules and replace with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // User avatars
    match /avatars/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Blog cover images
    match /blog-covers/{blogId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 📱 Step 7: Build for Production

### 7.1 Install EAS CLI

```bash
npm install -g @expo/eas-cli
```

### 7.2 Login to Expo

```bash
eas login
```

### 7.3 Configure EAS Build

The `eas.json` file is already configured. You can customize it if needed.

### 7.4 Build for Android

```bash
# Build APK for testing
eas build --platform android --profile preview

# Build AAB for Play Store
eas build --platform android --profile production
```

### 7.5 Build for iOS

```bash
# Build for iOS Simulator
eas build --platform ios --profile preview

# Build for App Store
eas build --platform ios --profile production
```

## 🚀 Step 8: Deploy to App Stores

### 8.1 Google Play Store

1. Create a Google Play Console account
2. Create a new app
3. Upload your AAB file
4. Fill in app details, screenshots, and description
5. Submit for review

### 8.2 Apple App Store

1. Create an Apple Developer account
2. Create a new app in App Store Connect
3. Upload your IPA file
4. Fill in app details, screenshots, and description
5. Submit for review

## 🔧 Step 9: Advanced Configuration

### 9.1 Push Notifications

1. In Expo Dashboard, go to your project
2. Enable push notifications
3. Configure APNs (iOS) and FCM (Android)
4. Update notification settings in the app

### 9.2 Analytics

1. In Firebase Console, go to Analytics
2. Enable Google Analytics
3. Set up custom events for better insights

### 9.3 Error Monitoring

1. In Firebase Console, go to Crashlytics
2. Enable crash reporting
3. Monitor app stability

## 🧪 Step 10: Testing Checklist

Before deploying, ensure you've tested:

### Core Functionality
- [ ] User registration and login
- [ ] Password reset
- [ ] Google OAuth (if implemented)
- [ ] Blog creation and editing
- [ ] Image upload
- [ ] Blog viewing and interaction
- [ ] Comments and replies
- [ ] User profiles
- [ ] Notifications
- [ ] Settings

### Admin Features
- [ ] Admin panel access
- [ ] User management
- [ ] Blog moderation
- [ ] Analytics dashboard

### Premium Features
- [ ] Subscription flow
- [ ] Premium content access
- [ ] Payment processing
- [ ] Subscription management

### Performance
- [ ] App startup time
- [ ] Image loading
- [ ] Scroll performance
- [ ] Memory usage

## 🆘 Troubleshooting

### Common Issues

1. **Firebase connection errors**
   - Check your Firebase config
   - Ensure Firestore and Storage are enabled
   - Verify security rules

2. **Image upload failures**
   - Check Storage security rules
   - Verify Firebase Storage is enabled
   - Check file size limits

3. **Authentication issues**
   - Verify Email/Password is enabled in Firebase
   - Check authorized domains
   - Ensure proper error handling

4. **Build failures**
   - Check EAS configuration
   - Verify all dependencies are installed
   - Check for TypeScript errors

### Getting Help

- Check the [Expo documentation](https://docs.expo.dev/)
- Review [Firebase documentation](https://firebase.google.com/docs)
- Check [Stripe documentation](https://stripe.com/docs)
- Open an issue in the project repository

## 🎉 Congratulations!

Your BlogifyX application is now fully set up and ready for production! You have:

- ✅ A complete React Native blogging app
- ✅ Firebase backend with authentication and storage
- ✅ Stripe payment integration
- ✅ Admin panel for content moderation
- ✅ Cross-platform deployment capability
- ✅ Production-ready security rules

The app is now ready to be deployed to both iOS and Android app stores. Good luck with your blogging platform! 