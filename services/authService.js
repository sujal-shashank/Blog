import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  sendPasswordResetEmail,
  updateProfile,
  updateEmail,
  updatePassword,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDB, COLLECTIONS } from '../config/firebaseConfig';

// Authentication service class
class AuthService {
  constructor() {
    this.auth = null;
    this.db = null;
    this.currentUser = null;
  }

  // Initialize the service
  initialize() {
    this.auth = getFirebaseAuth();
    this.db = getFirebaseDB();
  }

  // Get current user
  getCurrentUser() {
    return this.auth?.currentUser;
  }

  // Sign in with email and password
  async signInWithEmail(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      const user = userCredential.user;
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(this.db, COLLECTIONS.USERS, user.uid));
      const userData = userDoc.data();
      
      return {
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          ...userData,
        },
      };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Sign up with email and password
  async signUpWithEmail(email, password, displayName, role = 'user') {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      const user = userCredential.user;
      
      // Update profile with display name
      await updateProfile(user, { displayName });
      
      // Create user profile in Firestore
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isEmailVerified: false,
        profile: {
          bio: '',
          avatar: '',
          website: '',
          socialLinks: {},
        },
        subscription: {
          plan: 'free',
          status: 'active',
          startDate: new Date().toISOString(),
          endDate: null,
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
      };
      
      await setDoc(doc(this.db, COLLECTIONS.USERS, user.uid), userData);
      
      return { user: userData };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Sign out
  async signOut() {
    try {
      await signOut(this.auth);
      this.currentUser = null;
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Check authentication state
  async checkAuthState() {
    return new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(this.auth, async (user) => {
        unsubscribe();
        
        if (user) {
          try {
            const userDoc = await getDoc(doc(this.db, COLLECTIONS.USERS, user.uid));
            const userData = userDoc.data();
            
            this.currentUser = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              ...userData,
            };
            
            resolve({
              user: this.currentUser,
              isAuthenticated: true,
            });
          } catch (error) {
            reject(error);
          }
        } else {
          this.currentUser = null;
          resolve({
            user: null,
            isAuthenticated: false,
          });
        }
      });
    });
  }

  // Reset password
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Update user profile
  async updateUserProfile(updates) {
    try {
      const user = this.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      await updateProfile(user, updates);
      
      // Update in Firestore
      const userRef = doc(this.db, COLLECTIONS.USERS, user.uid);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
      
      return { success: true };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Update email
  async updateEmail(newEmail) {
    try {
      const user = this.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      await updateEmail(user, newEmail);
      
      // Update in Firestore
      const userRef = doc(this.db, COLLECTIONS.USERS, user.uid);
      await updateDoc(userRef, {
        email: newEmail,
        updatedAt: new Date().toISOString(),
      });
      
      return { success: true };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Update password
  async updatePassword(newPassword) {
    try {
      const user = this.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      await updatePassword(user, newPassword);
      return { success: true };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Delete user account
  async deleteUserAccount(password) {
    try {
      const user = this.getCurrentUser();
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);
      
      // Delete user data from Firestore
      await deleteDoc(doc(this.db, COLLECTIONS.USERS, user.uid));
      
      // Delete user account
      await deleteUser(user);
      
      this.currentUser = null;
      return { success: true };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Get user data from Firestore
  async getUserData(userId) {
    try {
      const userDoc = await getDoc(doc(this.db, COLLECTIONS.USERS, userId));
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }
      return userDoc.data();
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Update user data in Firestore
  async updateUserData(userId, updates) {
    try {
      const userRef = doc(this.db, COLLECTIONS.USERS, userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
      return { success: true };
    } catch (error) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  // Get error message from Firebase error code
  getErrorMessage(errorCode) {
    const errorMessages = {
      'auth/user-not-found': 'No account found with this email address.',
      'auth/wrong-password': 'Incorrect password.',
      'auth/email-already-in-use': 'An account with this email already exists.',
      'auth/weak-password': 'Password should be at least 6 characters.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/user-disabled': 'This account has been disabled.',
      'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Please check your connection.',
      'auth/requires-recent-login': 'Please log in again to perform this action.',
      'auth/invalid-credential': 'Invalid credentials.',
      'auth/account-exists-with-different-credential': 'An account already exists with the same email address but different sign-in credentials.',
      'auth/operation-not-allowed': 'This operation is not allowed.',
      'auth/invalid-verification-code': 'Invalid verification code.',
      'auth/invalid-verification-id': 'Invalid verification ID.',
      'auth/quota-exceeded': 'Quota exceeded.',
      'auth/captcha-check-failed': 'Captcha check failed.',
      'auth/invalid-phone-number': 'Invalid phone number.',
      'auth/missing-phone-number': 'Phone number is required.',
      'auth/invalid-recaptcha-token': 'Invalid reCAPTCHA token.',
      'auth/missing-recaptcha-token': 'reCAPTCHA token is required.',
    };
    
    return errorMessages[errorCode] || 'An error occurred. Please try again.';
  }
}

// Create and export singleton instance
const authService = new AuthService();

// Export functions for backward compatibility
export const signInUser = (email, password) => authService.signInWithEmail(email, password);
export const signUpUser = (email, password, displayName, role) => authService.signUpWithEmail(email, password, displayName, role);
export const signOutUser = () => authService.signOut();
export const checkAuthState = () => authService.checkAuthState();
export const resetPassword = (email) => authService.resetPassword(email);
export const updateUserProfile = (updates) => authService.updateUserProfile(updates);
export const updateEmail = (newEmail) => authService.updateEmail(newEmail);
export const updatePassword = (newPassword) => authService.updatePassword(newPassword);
export const deleteUserAccount = (password) => authService.deleteUserAccount(password);
export const getUserData = (userId) => authService.getUserData(userId);
export const updateUserData = (userId, updates) => authService.updateUserData(userId, updates);

// Export the service instance
export default authService; 