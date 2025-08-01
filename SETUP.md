# BlogifyX Setup Guide

This guide will help you set up the BlogifyX React Native blogging app on your local machine.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Expo CLI** - Install with `npm install -g @expo/cli`
- **Git** - [Download here](https://git-scm.com/)
- **Android Studio** (for Android development) - [Download here](https://developer.android.com/studio)
- **Xcode** (for iOS development, macOS only) - Available on Mac App Store

## Initial Setup

### 1. Clone or Download the Project

If you have this project as a ZIP file, extract it to your desired location.

### 2. Set up Git Repository

Run the provided setup script:
```bash
# On Windows
setup-git.bat

# On macOS/Linux
chmod +x setup-git.sh
./setup-git.sh
```

Or manually set up Git:
```bash
git init
git add .
git commit -m "Initial commit: BlogifyX React Native blogging app setup"
git remote add origin YOUR_REPOSITORY_URL
git branch -M main
git push -u origin main
```

### 3. Install Dependencies

```bash
npm install
# or
yarn install
```

### 4. Environment Configuration

1. Copy the environment template:
   ```bash
   cp env.example .env
   ```

2. Edit the `.env` file and fill in your configuration:
   - Firebase configuration
   - Stripe keys
   - Other API keys

## Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name (e.g., "blogifyx-app")
4. Follow the setup wizard

### 2. Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Enable Email/Password authentication
4. (Optional) Enable Google authentication

### 3. Create Firestore Database

1. Go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" for development
4. Select a location close to your users

### 4. Set up Storage

1. Go to "Storage"
2. Click "Get started"
3. Choose "Start in test mode" for development
4. Select the same location as Firestore

### 5. Get Firebase Configuration

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" and select "Web"
4. Copy the configuration object
5. Update your `.env` file with these values

## Stripe Setup

### 1. Create Stripe Account

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign up for a free account
3. Complete account verification

### 2. Get API Keys

1. In Stripe Dashboard, go to "Developers" > "API keys"
2. Copy your publishable key and secret key
3. Update your `.env` file

### 3. Set up Webhooks (Optional)

1. Go to "Developers" > "Webhooks"
2. Add endpoint: `https://your-api-domain.com/stripe/webhook`
3. Select events: `customer.subscription.created`, `customer.subscription.updated`, etc.
4. Copy the webhook secret to your `.env` file

## Running the App

### 1. Start Development Server

```bash
npx expo start
```

### 2. Run on Device/Simulator

- **Android**: Press `a` in the terminal or scan QR code with Expo Go app
- **iOS**: Press `i` in the terminal or scan QR code with Camera app
- **Web**: Press `w` in the terminal

### 3. Development Tools

- **Expo DevTools**: Opens automatically in browser
- **React Native Debugger**: Install separately for advanced debugging

## Project Structure

```
blogifyx-app/
├── assets/                 # Images, fonts, etc.
├── components/            # Reusable UI components
├── screens/              # App screens
│   ├── Auth/            # Authentication screens
│   ├── User/            # User dashboard screens
│   └── Admin/           # Admin panel screens
├── config/              # Configuration files
├── services/           # API and service functions
├── redux/             # State management
├── App.js             # Main app component
└── package.json       # Dependencies
```

## Key Features

### Authentication
- Email/password login
- Google OAuth (coming soon)
- Password reset
- User profile management

### Blog Management
- Create, edit, delete blogs
- Rich text editor
- Image uploads
- Tags and categories

### User Dashboard
- View all blogs
- Analytics and insights
- Profile customization
- Settings management

### Admin Panel
- User management
- Blog moderation
- Analytics dashboard
- System settings

### SaaS Features
- Subscription plans (Free, Premium, Pro)
- Stripe payment integration
- Feature gating
- Usage limits

## Development Workflow

### 1. Making Changes

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Test thoroughly

4. Commit your changes:
   ```bash
   git add .
   git commit -m "Add feature: description"
   ```

5. Push to remote:
   ```bash
   git push origin feature/your-feature-name
   ```

### 2. Code Style

- Use ESLint and Prettier for code formatting
- Follow React Native best practices
- Use TypeScript for better type safety (optional)
- Write meaningful commit messages

### 3. Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix
```

## Deployment

### Android (Play Store)

1. Configure EAS Build:
   ```bash
   eas build:configure
   ```

2. Build for production:
   ```bash
   eas build --platform android --profile production
   ```

3. Submit to Play Store:
   ```bash
   eas submit --platform android
   ```

### iOS (App Store)

1. Build for production:
   ```bash
   eas build --platform ios --profile production
   ```

2. Submit to App Store:
   ```bash
   eas submit --platform ios
   ```

## Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `npx expo start --clear`
2. **Firebase connection errors**: Check your Firebase configuration
3. **Stripe payment issues**: Verify your API keys and webhook setup
4. **Build failures**: Check EAS Build logs for specific errors

### Getting Help

1. Check the [Expo documentation](https://docs.expo.dev/)
2. Review [React Native documentation](https://reactnative.dev/)
3. Check Firebase and Stripe documentation
4. Create an issue in the project repository

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Happy coding! 🚀** 