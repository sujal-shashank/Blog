import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { getFirebaseDB, COLLECTIONS } from '../../config/firebaseConfig';
import { SUBSCRIPTION_PLANS, SUBSCRIPTION_STATUS } from '../../config/stripeConfig';

// Async thunks
export const updateSubscription = createAsyncThunk(
  'subscription/updateSubscription',
  async ({ userId, subscriptionData }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      const updateData = {
        subscription: {
          ...subscriptionData,
          updatedAt: new Date().toISOString(),
        },
        updatedAt: new Date().toISOString(),
      };
      
      await updateDoc(userRef, updateData);
      
      return updateData.subscription;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSubscription = createAsyncThunk(
  'subscription/fetchSubscription',
  async (userId, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }
      
      const userData = userDoc.data();
      return userData.subscription || SUBSCRIPTION_PLANS.FREE;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  currentPlan: SUBSCRIPTION_PLANS.FREE,
  status: SUBSCRIPTION_STATUS.ACTIVE,
  startDate: null,
  endDate: null,
  stripeCustomerId: null,
  stripeSubscriptionId: null,
  billingHistory: [],
  isLoading: false,
  isUpdating: false,
  error: null,
};

// Subscription slice
const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSubscription: (state, action) => {
      state.currentPlan = action.payload.plan || state.currentPlan;
      state.status = action.payload.status || state.status;
      state.startDate = action.payload.startDate || state.startDate;
      state.endDate = action.payload.endDate || state.endDate;
      state.stripeCustomerId = action.payload.stripeCustomerId || state.stripeCustomerId;
      state.stripeSubscriptionId = action.payload.stripeSubscriptionId || state.stripeSubscriptionId;
    },
    updateBillingHistory: (state, action) => {
      state.billingHistory = [...state.billingHistory, action.payload];
    },
    clearBillingHistory: (state) => {
      state.billingHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Update Subscription
      .addCase(updateSubscription.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateSubscription.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.currentPlan = action.payload.plan || state.currentPlan;
        state.status = action.payload.status || state.status;
        state.startDate = action.payload.startDate || state.startDate;
        state.endDate = action.payload.endDate || state.endDate;
        state.stripeCustomerId = action.payload.stripeCustomerId || state.stripeCustomerId;
        state.stripeSubscriptionId = action.payload.stripeSubscriptionId || state.stripeSubscriptionId;
      })
      .addCase(updateSubscription.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Fetch Subscription
      .addCase(fetchSubscription.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPlan = action.payload.plan || state.currentPlan;
        state.status = action.payload.status || state.status;
        state.startDate = action.payload.startDate || state.startDate;
        state.endDate = action.payload.endDate || state.endDate;
        state.stripeCustomerId = action.payload.stripeCustomerId || state.stripeCustomerId;
        state.stripeSubscriptionId = action.payload.stripeSubscriptionId || state.stripeSubscriptionId;
      })
      .addCase(fetchSubscription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const { 
  clearError, 
  setSubscription, 
  updateBillingHistory, 
  clearBillingHistory 
} = subscriptionSlice.actions;

// Export selectors
export const selectSubscription = (state) => state.subscription;
export const selectCurrentPlan = (state) => state.subscription.currentPlan;
export const selectSubscriptionStatus = (state) => state.subscription.status;
export const selectSubscriptionLoading = (state) => state.subscription.isLoading;
export const selectSubscriptionUpdating = (state) => state.subscription.isUpdating;
export const selectSubscriptionError = (state) => state.subscription.error;
export const selectBillingHistory = (state) => state.subscription.billingHistory;

// Helper selectors
export const selectIsPremium = (state) => {
  const plan = state.subscription.currentPlan;
  return plan === 'premium' || plan === 'pro';
};

export const selectIsPro = (state) => {
  return state.subscription.currentPlan === 'pro';
};

export const selectPlanLimits = (state) => {
  const plan = state.subscription.currentPlan;
  return SUBSCRIPTION_PLANS[plan.toUpperCase()]?.limits || SUBSCRIPTION_PLANS.FREE.limits;
};

export const selectPlanFeatures = (state) => {
  const plan = state.subscription.currentPlan;
  return SUBSCRIPTION_PLANS[plan.toUpperCase()]?.features || SUBSCRIPTION_PLANS.FREE.features;
};

// Export reducer
export default subscriptionSlice.reducer; 