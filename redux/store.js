import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createLogger } from 'redux-logger';

// Import reducers
import authReducer from './slices/authSlice';
import blogReducer from './slices/blogSlice';
import userReducer from './slices/userSlice';
import subscriptionReducer from './slices/subscriptionSlice';
import notificationReducer from './slices/notificationSlice';
import commentReducer from './slices/commentSlice';
import uiReducer from './slices/uiSlice';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'user', 'subscription'], // Only persist these reducers
  blacklist: ['ui', 'notifications'], // Don't persist these reducers
};

// Create logger middleware for development
const logger = createLogger({
  collapsed: true,
  duration: true,
});

// Configure store
export const store = configureStore({
  reducer: {
    auth: persistReducer(persistConfig, authReducer),
    blog: blogReducer,
    user: persistReducer(persistConfig, userReducer),
    subscription: persistReducer(persistConfig, subscriptionReducer),
    notifications: notificationReducer,
    comments: commentReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['auth.user', 'user.profile'],
      },
    }).concat(logger),
  devTools: __DEV__,
});

// Create persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 