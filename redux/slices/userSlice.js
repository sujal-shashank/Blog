import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { getFirebaseDB, COLLECTIONS } from '../../config/firebaseConfig';

// Async thunks
export const updateUserProfile = createAsyncThunk(
  'user/updateUserProfile',
  async ({ userId, profileData }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      const updateData = {
        ...profileData,
        updatedAt: new Date().toISOString(),
      };
      
      await updateDoc(userRef, updateData);
      
      return updateData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserSettings = createAsyncThunk(
  'user/updateUserSettings',
  async ({ userId, settings }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      const updateData = {
        settings: {
          ...settings,
        },
        updatedAt: new Date().toISOString(),
      };
      
      await updateDoc(userRef, updateData);
      
      return updateData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  'user/fetchUserProfile',
  async (userId, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }
      
      return userDoc.data();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  profile: {
    bio: '',
    avatar: '',
    website: '',
    socialLinks: {},
  },
  settings: {
    notifications: true,
    emailNotifications: true,
    pushNotifications: true,
    privacy: 'public',
    theme: 'light',
    language: 'en',
  },
  stats: {
    totalPosts: 0,
    totalLikes: 0,
    totalViews: 0,
    totalComments: 0,
  },
  isLoading: false,
  isUpdating: false,
  error: null,
};

// User slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setProfile: (state, action) => {
      state.profile = { ...state.profile, ...action.payload };
    },
    setSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    setStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    updateStats: (state, action) => {
      const { type, value } = action.payload;
      switch (type) {
        case 'posts':
          state.stats.totalPosts += value;
          break;
        case 'likes':
          state.stats.totalLikes += value;
          break;
        case 'views':
          state.stats.totalViews += value;
          break;
        case 'comments':
          state.stats.totalComments += value;
          break;
        default:
          break;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Update User Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.profile = { ...state.profile, ...action.payload };
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Update User Settings
      .addCase(updateUserSettings.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateUserSettings.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.settings = { ...state.settings, ...action.payload.settings };
      })
      .addCase(updateUserSettings.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Fetch User Profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        const userData = action.payload;
        state.profile = userData.profile || state.profile;
        state.settings = userData.settings || state.settings;
        state.stats = userData.stats || state.stats;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const { 
  clearError, 
  setProfile, 
  setSettings, 
  setStats, 
  updateStats 
} = userSlice.actions;

// Export selectors
export const selectUserProfile = (state) => state.user.profile;
export const selectUserSettings = (state) => state.user.settings;
export const selectUserStats = (state) => state.user.stats;
export const selectUserLoading = (state) => state.user.isLoading;
export const selectUserUpdating = (state) => state.user.isUpdating;
export const selectUserError = (state) => state.user.error;

// Export reducer
export default userSlice.reducer; 