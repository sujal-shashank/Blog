# BlogifyX - Cross-Platform React Native Blogging App with SaaS Support

A full-featured blogging mobile application built with React Native and Expo, featuring Firebase integration, Stripe payments, admin controls, and modern UI design.

## 🚀 Features

### 🔐 Authentication & User Management
- **Firebase Authentication** with email/password and Google OAuth
- **Role-based access control** (User, Admin)
- **User profiles** with customizable avatars and bios
- **Secure password management** with reset functionality

### 📝 Blog Management
- **Rich text editor** for creating and editing blog posts
- **Image upload** with Firebase Storage integration
- **Category system** for organizing content
- **Draft and publish** workflow
- **Premium post** feature for enhanced visibility

### 💬 Social Features
- **Like and comment** system on blog posts
- **Real-time notifications** for engagement
- **Share functionality** for social media integration
- **User following** system (planned)

### 🎨 Modern UI/UX
- **NativeWind/Tailwind CSS** for consistent styling
- **Responsive design** for all screen sizes
- **Dark mode support** (planned)
- **Smooth animations** and transitions
- **Intuitive navigation** with bottom tabs and drawer

### 💳 SaaS & Monetization
- **Stripe integration** for subscription management
- **Free and Premium tiers** with feature gating
- **Subscription management** with billing history
- **Premium content** access control

### 🔧 Admin Panel
- **User management** with moderation tools
- **Blog moderation** with approval workflow
- **Analytics dashboard** with key metrics
- **Content management** tools

### 📱 Cross-Platform
- **iOS and Android** support via Expo
- **Push notifications** with Expo Notifications
- **Offline support** with data persistence
- **App Store ready** with EAS Build

## 🛠 Tech Stack

### Frontend
- **React Native** (0.73.6) - Cross-platform mobile development
- **Expo** (50.0.0) - Development platform and build tools
- **NativeWind** (2.0.11) - Tailwind CSS for React Native
- **React Navigation** (6.x) - Navigation library
- **Redux Toolkit** (2.0.1) - State management
- **React Hook Form** (7.48.2) - Form handling

### Backend & Services
- **Firebase** (10.7.1) - Backend as a Service
  - **Firestore** - NoSQL database
  - **Firebase Auth** - Authentication
  - **Firebase Storage** - File storage
  - **Firebase Functions** - Serverless functions
- **Stripe** (0.35.0) - Payment processing
- **Expo Notifications** - Push notifications

### Development Tools
- **TypeScript** (5.1.3) - Type safety
- **ESLint** (8.55.0) - Code linting
- **Prettier** (3.1.0) - Code formatting
- **Jest** (29.2.1) - Testing framework

## 📁 Project Structure

```
blogifyx-app/
├── assets/                 # Static assets (fonts, images)
├── components/            # Reusable UI components
│   ├── BlogCard.js       # Blog post card component
│   ├── CommentBox.js     # Comment display component
│   ├── LoadingSpinner.js # Loading indicator
│   ├── EmptyState.js     # Empty state component
│   └── CustomDrawerContent.js # Admin drawer content
├── config/               # Configuration files
│   ├── firebaseConfig.js # Firebase configuration
│   └── stripeConfig.js   # Stripe configuration
├── redux/                # Redux state management
│   ├── store.js         # Redux store configuration
│   └── slices/          # Redux slices
│       ├── authSlice.js     # Authentication state
│       ├── blogSlice.js     # Blog management
│       ├── userSlice.js     # User data
│       ├── commentSlice.js  # Comments
│       ├── notificationSlice.js # Notifications
│       ├── subscriptionSlice.js # Subscriptions
│       └── uiSlice.js       # UI state
├── screens/              # Screen components
│   ├── Auth/            # Authentication screens
│   │   ├── LoginScreen.js
│   │   └── SignupScreen.js
│   ├── User/            # User screens
│   │   ├── DashboardScreen.js
│   │   ├── CreateBlogScreen.js
│   │   ├── ProfileScreen.js
│   │   ├── BlogDetailScreen.js
│   │   ├── NotificationsScreen.js
│   │   └── SettingsScreen.js
│   └── Admin/           # Admin screens
│       └── AdminPanelScreen.js
├── services/            # API and service functions
│   ├── authService.js   # Authentication service
│   ├── blogService.js   # Blog management service
│   └── commentService.js # Comment service
├── App.js              # Main app component
├── package.json        # Dependencies and scripts
└── README.md          # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (>=16.0.0)
- npm (>=8.0.0)
- Expo CLI
- Firebase project
- Stripe account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/blogifyx.git
   cd blogifyx
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   # Firebase Configuration
   EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Stripe Configuration
   EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   ```

4. **Firebase Setup**
   - Create a new Firebase project
   - Enable Authentication (Email/Password, Google)
   - Create Firestore database
   - Set up Firebase Storage
   - Configure security rules

5. **Stripe Setup**
   - Create a Stripe account
   - Set up products and pricing plans
   - Configure webhook endpoints

6. **Run the application**
   ```bash
   # Start development server
   npm start

   # Run on iOS simulator
   npm run ios

   # Run on Android emulator
   npm run android
   ```

## 🔧 Configuration

### Firebase Configuration
Update `config/firebaseConfig.js` with your Firebase project settings:

```javascript
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
```

### Stripe Configuration
Update `config/stripeConfig.js` with your Stripe settings:

```javascript
export const STRIPE_CONFIG = {
  publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  merchantIdentifier: 'your_merchant_identifier',
};
```

## 📱 App Features

### User Features
- **Authentication**: Sign up, login, password reset
- **Blog Creation**: Rich text editor with image upload
- **Content Discovery**: Browse, search, and filter blogs
- **Social Interaction**: Like, comment, and share posts
- **Profile Management**: Edit profile, view stats
- **Notifications**: Real-time push notifications
- **Settings**: Customize app preferences

### Admin Features
- **Dashboard**: Overview of platform metrics
- **User Management**: View, suspend, and manage users
- **Content Moderation**: Approve, reject, or suspend blogs
- **Analytics**: View platform statistics and trends
- **System Settings**: Configure platform parameters

### Premium Features
- **Enhanced Visibility**: Premium posts get featured placement
- **Advanced Analytics**: Detailed post performance metrics
- **Priority Support**: Dedicated customer support
- **Custom Branding**: Remove platform branding

## 🚀 Deployment

### Development Build
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for development
eas build --profile development --platform all
```

### Production Build
```bash
# Build for production
eas build --profile production --platform all

# Submit to app stores
eas submit --platform ios
eas submit --platform android
```

### Environment Variables
Set up environment variables for different build profiles in `eas.json`:

```json
{
  "build": {
    "development": {
      "env": {
        "EXPO_PUBLIC_FIREBASE_PROJECT_ID": "dev-project-id"
      }
    },
    "production": {
      "env": {
        "EXPO_PUBLIC_FIREBASE_PROJECT_ID": "prod-project-id"
      }
    }
  }
}
```

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📊 Analytics & Monitoring

### Firebase Analytics
- User engagement tracking
- Content performance metrics
- User behavior analysis
- Conversion tracking

### Error Monitoring
- Crash reporting with Firebase Crashlytics
- Performance monitoring
- Real-time error alerts

## 🔒 Security

### Data Protection
- **Encrypted data transmission** with HTTPS
- **Secure authentication** with Firebase Auth
- **Input validation** and sanitization
- **Rate limiting** for API endpoints

### Privacy Compliance
- **GDPR compliance** with data export/deletion
- **Privacy policy** and terms of service
- **User consent** management
- **Data retention** policies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow ESLint configuration
- Use Prettier for code formatting
- Write meaningful commit messages
- Add tests for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Wiki](https://github.com/your-username/blogifyx/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/blogifyx/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/blogifyx/discussions)
- **Email**: support@blogifyx.com

## 🙏 Acknowledgments

- [Expo](https://expo.dev/) for the amazing development platform
- [Firebase](https://firebase.google.com/) for backend services
- [Stripe](https://stripe.com/) for payment processing
- [React Native](https://reactnative.dev/) community for the ecosystem
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework

## 📈 Roadmap

### Phase 1 (Current)
- ✅ Core blogging functionality
- ✅ User authentication
- ✅ Basic admin panel
- ✅ Payment integration

### Phase 2 (Next)
- 🔄 Advanced analytics
- 🔄 Social features (following, mentions)
- 🔄 Content discovery algorithms
- 🔄 Mobile app store deployment

### Phase 3 (Future)
- 📋 AI-powered content recommendations
- 📋 Advanced monetization features
- 📋 Multi-language support
- 📋 Web dashboard for admins

---

**Built with ❤️ by the BlogifyX Team** 