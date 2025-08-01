import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  updateDoc,
  doc,
  serverTimestamp 
} from 'firebase/firestore';
import { getFirebaseDB, COLLECTIONS } from '../../config/firebaseConfig';

// Async thunks
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async ({ userId, limitCount = 20 }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const q = query(
        collection(db, COLLECTIONS.NOTIFICATIONS),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(q);
      const notifications = [];
      
      querySnapshot.forEach((doc) => {
        notifications.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return notifications;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'notifications/markNotificationAsRead',
  async ({ notificationId }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const notificationRef = doc(db, COLLECTIONS.NOTIFICATIONS, notificationId);
      
      await updateDoc(notificationRef, {
        isRead: true,
        readAt: serverTimestamp(),
      });
      
      return notificationId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllNotificationsAsRead',
  async ({ userId }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const q = query(
        collection(db, COLLECTIONS.NOTIFICATIONS),
        where('userId', '==', userId),
        where('isRead', '==', false)
      );
      
      const querySnapshot = await getDocs(q);
      const updatePromises = querySnapshot.docs.map((doc) =>
        updateDoc(doc.ref, {
          isRead: true,
          readAt: serverTimestamp(),
        })
      );
      
      await Promise.all(updatePromises);
      
      return querySnapshot.docs.map(doc => doc.id);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createNotification = createAsyncThunk(
  'notifications/createNotification',
  async ({ userId, type, title, message, data = {} }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      
      const notificationData = {
        userId,
        type,
        title,
        message,
        data,
        isRead: false,
        createdAt: serverTimestamp(),
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), notificationData);
      
      return {
        id: docRef.id,
        ...notificationData,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isUpdating: false,
  error: null,
};

// Notification slice
const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },
    markAsRead: (state, action) => {
      const notificationId = action.payload;
      const notification = state.notifications.find(n => n.id === notificationId);
      if (notification && !notification.isRead) {
        notification.isRead = true;
        notification.readAt = new Date().toISOString();
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.isRead = true;
        notification.readAt = new Date().toISOString();
      });
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
    updateUnreadCount: (state, action) => {
      state.unreadCount = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload;
        state.unreadCount = action.payload.filter(n => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Mark Notification As Read
      .addCase(markNotificationAsRead.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        state.isUpdating = false;
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        if (notification && !notification.isRead) {
          notification.isRead = true;
          notification.readAt = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Mark All Notifications As Read
      .addCase(markAllNotificationsAsRead.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.isUpdating = false;
        state.notifications.forEach(notification => {
          notification.isRead = true;
          notification.readAt = new Date().toISOString();
        });
        state.unreadCount = 0;
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Create Notification
      .addCase(createNotification.fulfilled, (state, action) => {
        state.notifications.unshift(action.payload);
        if (!action.payload.isRead) {
          state.unreadCount += 1;
        }
      });
  },
});

// Export actions
export const { 
  clearError, 
  addNotification, 
  markAsRead, 
  markAllAsRead, 
  clearNotifications, 
  updateUnreadCount 
} = notificationSlice.actions;

// Export selectors
export const selectNotifications = (state) => state.notifications.notifications;
export const selectUnreadCount = (state) => state.notifications.unreadCount;
export const selectNotificationLoading = (state) => state.notifications.isLoading;
export const selectNotificationUpdating = (state) => state.notifications.isUpdating;
export const selectNotificationError = (state) => state.notifications.error;

// Helper selectors
export const selectUnreadNotifications = (state) => 
  state.notifications.notifications.filter(n => !n.isRead);

export const selectReadNotifications = (state) => 
  state.notifications.notifications.filter(n => n.isRead);

export const selectNotificationsByType = (state, type) => 
  state.notifications.notifications.filter(n => n.type === type);

// Export reducer
export default notificationSlice.reducer; 