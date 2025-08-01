import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "your-api-key",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "your-auth-domain",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "your-project-id",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "your-storage-bucket",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "your-sender-id",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "your-app-id",
};

// Initialize Firebase
let app;
let auth;
let db;
let storage;
let functions;

export const initializeFirebase = async () => {
  try {
    if (!app) {
      app = initializeApp(firebaseConfig);
    }
    
    if (!auth) {
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
      });
    }
    
    if (!db) {
      db = getFirestore(app);
    }
    
    if (!storage) {
      storage = getStorage(app);
    }
    
    if (!functions) {
      functions = getFunctions(app);
    }
    
    console.log('Firebase initialized successfully');
    return { app, auth, db, storage, functions };
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    throw error;
  }
};

// Export Firebase instances
export const getFirebaseApp = () => app;
export const getFirebaseAuth = () => auth;
export const getFirebaseDB = () => db;
export const getFirebaseStorage = () => storage;
export const getFirebaseFunctions = () => functions;

// Firestore collections
export const COLLECTIONS = {
  USERS: 'users',
  BLOGS: 'blogs',
  COMMENTS: 'comments',
  LIKES: 'likes',
  SUBSCRIPTIONS: 'subscriptions',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
  ANALYTICS: 'analytics',
};

// Storage paths
export const STORAGE_PATHS = {
  USER_AVATARS: 'avatars',
  BLOG_IMAGES: 'blog-images',
  BLOG_COVERS: 'blog-covers',
  TEMP_UPLOADS: 'temp-uploads',
};

// Default export
export default {
  initializeFirebase,
  getFirebaseApp,
  getFirebaseAuth,
  getFirebaseDB,
  getFirebaseStorage,
  getFirebaseFunctions,
  COLLECTIONS,
  STORAGE_PATHS,
}; 