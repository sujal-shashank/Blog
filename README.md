# BlogifyX - Cross-Platform React Native Blogging App with SaaS Support

A full-featured blogging mobile app built with **React Native** and **Expo**, targeting both Android and iOS, with scalable **SaaS integration**, **admin control**, and **user blog functionality**.

## 🚀 Features

### 🔐 Authentication
- Firebase Authentication
- Email + Password login
- Google OAuth integration
- Role-based access (User, Admin)

### 📱 User Dashboard
- Create, edit, delete blogs
- Like, comment, share functionality
- Profile management with bio, photo, links
- Blog filters: recent, trending, own posts

### 🛡️ Admin Panel
- Blog moderation (approve/delete)
- User management
- Analytics dashboard
- Report handling

### 📷 Media Upload
- Firebase Storage integration
- Blog cover image uploads
- Cloudinary support

### 🔔 Notifications
- Push notifications for likes/comments
- Admin alerts
- Expo Push Notifications

### 💳 SaaS Support
- Free & Premium user tiers
- Stripe payment integration
- Feature gating based on subscription plans
- Usage limits and restrictions

## 🛠️ Tech Stack

### Frontend
- **React Native** with **Expo**
- **NativeWind** (Tailwind CSS for React Native)
- **React Navigation** for routing
- **React Icons** for UI icons

### Backend
- **Node.js** + **Express** OR **Firebase Functions**
- **Firebase Firestore** OR **MongoDB Atlas**
- **Firebase Auth** OR **JWT** + **bcrypt**

### Services
- **Firebase Storage** / **Cloudinary** for media
- **Stripe** for payments
- **Expo Push Notifications**

## 📁 Project Structure

```
/blogifyx-app
├── assets/                 # Images, fonts, etc.
├── components/            # Reusable UI components
│   ├── BlogCard.js
│   ├── CommentBox.js
│   └── Header.js
├── screens/              # App screens
│   ├── Auth/
│   │   ├── LoginScreen.js
│   │   └── SignupScreen.js
│   ├── User/
│   │   ├── DashboardScreen.js
│   │   ├── CreateBlogScreen.js
│   │   └── ProfileScreen.js
│   └── Admin/
│       └── AdminPanelScreen.js
├── config/              # Configuration files
│   ├── firebaseConfig.js
│   └── stripeConfig.js
├── services/           # API and service functions
│   ├── api.js
│   ├── authService.js
│   ├── blogService.js
│   └── stripeService.js
├── redux/             # State management
├── App.js            # Main app component
└── tailwind.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd blogifyx-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Fill in your configuration
   # Firebase config
   # Stripe keys
   # Other API keys
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication (Email/Password, Google)
3. Create Firestore database
4. Set up Firebase Storage
5. Add your Firebase config to `config/firebaseConfig.js`

### Stripe Setup

1. Create a Stripe account
2. Get your publishable and secret keys
3. Set up webhook endpoints
4. Configure subscription plans
5. Add Stripe config to `config/stripeConfig.js`

## 📱 Building for Production

### Android (Play Store)
```bash
# Configure EAS Build
eas build:configure

# Build for production
eas build --platform android --profile production

# Submit to Play Store
eas submit --platform android
```

### iOS (App Store)
```bash
# Build for production
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file with the following variables:

```env
# Firebase
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Stripe
STRIPE_PUBLISHABLE_KEY=your_publishable_key
STRIPE_SECRET_KEY=your_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret

# Other
EXPO_PUBLIC_API_URL=your_api_url
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📦 Deployment

### Backend Deployment
- **Firebase Functions**: `firebase deploy --only functions`
- **Express Server**: Deploy to Heroku, Vercel, or AWS

### Mobile App Deployment
- **Android**: Use EAS Build and submit to Google Play Store
- **iOS**: Use EAS Build and submit to Apple App Store

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/blogifyx/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🔮 Roadmap

- [ ] Web admin dashboard
- [ ] Markdown editor for blogs
- [ ] AI blog writing assistant
- [ ] Offline save-and-sync
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Social media integration

---

**Built with ❤️ using React Native and Expo** 