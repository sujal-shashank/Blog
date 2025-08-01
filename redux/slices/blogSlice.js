import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp
} from 'firebase/firestore';
import { getFirebaseDB, COLLECTIONS } from '../../config/firebaseConfig';

// Async thunks
export const fetchBlogs = createAsyncThunk(
  'blog/fetchBlogs',
  async ({ filter = 'recent', lastDoc = null, limitCount = 10 }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      let q = collection(db, COLLECTIONS.BLOGS);
      
      // Apply filters
      switch (filter) {
        case 'recent':
          q = query(q, orderBy('createdAt', 'desc'), limit(limitCount));
          break;
        case 'trending':
          q = query(q, orderBy('likes', 'desc'), orderBy('createdAt', 'desc'), limit(limitCount));
          break;
        case 'popular':
          q = query(q, orderBy('views', 'desc'), orderBy('createdAt', 'desc'), limit(limitCount));
          break;
        default:
          q = query(q, orderBy('createdAt', 'desc'), limit(limitCount));
      }
      
      // Apply pagination
      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }
      
      const querySnapshot = await getDocs(q);
      const blogs = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return {
        blogs,
        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
        hasMore: querySnapshot.docs.length === limitCount,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUserBlogs = createAsyncThunk(
  'blog/fetchUserBlogs',
  async ({ userId, lastDoc = null, limitCount = 10 }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      let q = query(
        collection(db, COLLECTIONS.BLOGS),
        where('authorId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      
      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }
      
      const querySnapshot = await getDocs(q);
      const blogs = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return {
        blogs,
        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
        hasMore: querySnapshot.docs.length === limitCount,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createBlog = createAsyncThunk(
  'blog/createBlog',
  async ({ title, content, coverImage, tags, isPublished = true }, { getState, rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const { user } = getState().auth;
      
      const blogData = {
        title,
        content,
        coverImage,
        tags: tags || [],
        authorId: user.uid,
        authorName: user.displayName,
        authorAvatar: user.photoURL,
        isPublished,
        status: isPublished ? 'published' : 'draft',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likes: 0,
        views: 0,
        comments: 0,
        readTime: Math.ceil(content.split(' ').length / 200), // Rough estimate
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.BLOGS), blogData);
      
      return {
        id: docRef.id,
        ...blogData,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateBlog = createAsyncThunk(
  'blog/updateBlog',
  async ({ blogId, updates }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const blogRef = doc(db, COLLECTIONS.BLOGS, blogId);
      
      const updateData = {
        ...updates,
        updatedAt: serverTimestamp(),
      };
      
      await updateDoc(blogRef, updateData);
      
      return {
        id: blogId,
        ...updateData,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteBlog = createAsyncThunk(
  'blog/deleteBlog',
  async (blogId, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      await deleteDoc(doc(db, COLLECTIONS.BLOGS, blogId));
      return blogId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchBlogById = createAsyncThunk(
  'blog/fetchBlogById',
  async (blogId, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const blogDoc = await getDoc(doc(db, COLLECTIONS.BLOGS, blogId));
      
      if (!blogDoc.exists()) {
        throw new Error('Blog not found');
      }
      
      return {
        id: blogDoc.id,
        ...blogDoc.data(),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const likeBlog = createAsyncThunk(
  'blog/likeBlog',
  async ({ blogId, userId }, { rejectWithValue }) => {
    try {
      const db = getFirebaseDB();
      const likeRef = doc(db, COLLECTIONS.LIKES, `${blogId}_${userId}`);
      const blogRef = doc(db, COLLECTIONS.BLOGS, blogId);
      
      const likeDoc = await getDoc(likeRef);
      
      if (likeDoc.exists()) {
        // Unlike
        await deleteDoc(likeRef);
        await updateDoc(blogRef, {
          likes: increment(-1),
        });
        return { blogId, liked: false };
      } else {
        // Like
        await setDoc(likeRef, {
          blogId,
          userId,
          createdAt: serverTimestamp(),
        });
        await updateDoc(blogRef, {
          likes: increment(1),
        });
        return { blogId, liked: true };
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  blogs: [],
  userBlogs: [],
  currentBlog: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  lastDoc: null,
  hasMore: true,
  filters: {
    current: 'recent',
    search: '',
    tags: [],
  },
};

// Blog slice
const blogSlice = createSlice({
  name: 'blog',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentBlog: (state) => {
      state.currentBlog = null;
    },
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearBlogs: (state) => {
      state.blogs = [];
      state.lastDoc = null;
      state.hasMore = true;
    },
    updateBlogInList: (state, action) => {
      const { id, updates } = action.payload;
      const blogIndex = state.blogs.findIndex(blog => blog.id === id);
      if (blogIndex !== -1) {
        state.blogs[blogIndex] = { ...state.blogs[blogIndex], ...updates };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Blogs
      .addCase(fetchBlogs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.blogs = [...state.blogs, ...action.payload.blogs];
        state.lastDoc = action.payload.lastDoc;
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch User Blogs
      .addCase(fetchUserBlogs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserBlogs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userBlogs = [...state.userBlogs, ...action.payload.blogs];
        state.lastDoc = action.payload.lastDoc;
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchUserBlogs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create Blog
      .addCase(createBlog.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.isCreating = false;
        state.blogs.unshift(action.payload);
        state.userBlogs.unshift(action.payload);
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload;
      })
      
      // Update Blog
      .addCase(updateBlog.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateBlog.fulfilled, (state, action) => {
        state.isUpdating = false;
        const { id, ...updates } = action.payload;
        
        // Update in blogs array
        const blogIndex = state.blogs.findIndex(blog => blog.id === id);
        if (blogIndex !== -1) {
          state.blogs[blogIndex] = { ...state.blogs[blogIndex], ...updates };
        }
        
        // Update in userBlogs array
        const userBlogIndex = state.userBlogs.findIndex(blog => blog.id === id);
        if (userBlogIndex !== -1) {
          state.userBlogs[userBlogIndex] = { ...state.userBlogs[userBlogIndex], ...updates };
        }
        
        // Update current blog if it's the same
        if (state.currentBlog && state.currentBlog.id === id) {
          state.currentBlog = { ...state.currentBlog, ...updates };
        }
      })
      .addCase(updateBlog.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Delete Blog
      .addCase(deleteBlog.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.isDeleting = false;
        const blogId = action.payload;
        
        // Remove from blogs array
        state.blogs = state.blogs.filter(blog => blog.id !== blogId);
        
        // Remove from userBlogs array
        state.userBlogs = state.userBlogs.filter(blog => blog.id !== blogId);
        
        // Clear current blog if it's the same
        if (state.currentBlog && state.currentBlog.id === blogId) {
          state.currentBlog = null;
        }
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload;
      })
      
      // Fetch Blog By ID
      .addCase(fetchBlogById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBlogById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentBlog = action.payload;
      })
      .addCase(fetchBlogById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Like Blog
      .addCase(likeBlog.fulfilled, (state, action) => {
        const { blogId, liked } = action.payload;
        
        // Update in blogs array
        const blogIndex = state.blogs.findIndex(blog => blog.id === blogId);
        if (blogIndex !== -1) {
          state.blogs[blogIndex].likes += liked ? 1 : -1;
        }
        
        // Update in userBlogs array
        const userBlogIndex = state.userBlogs.findIndex(blog => blog.id === blogId);
        if (userBlogIndex !== -1) {
          state.userBlogs[userBlogIndex].likes += liked ? 1 : -1;
        }
        
        // Update current blog if it's the same
        if (state.currentBlog && state.currentBlog.id === blogId) {
          state.currentBlog.likes += liked ? 1 : -1;
        }
      });
  },
});

// Export actions
export const { 
  clearError, 
  clearCurrentBlog, 
  setFilter, 
  clearBlogs, 
  updateBlogInList 
} = blogSlice.actions;

// Export selectors
export const selectBlogs = (state) => state.blog.blogs;
export const selectUserBlogs = (state) => state.blog.userBlogs;
export const selectCurrentBlog = (state) => state.blog.currentBlog;
export const selectBlogLoading = (state) => state.blog.isLoading;
export const selectBlogCreating = (state) => state.blog.isCreating;
export const selectBlogUpdating = (state) => state.blog.isUpdating;
export const selectBlogDeleting = (state) => state.blog.isDeleting;
export const selectBlogError = (state) => state.blog.error;
export const selectBlogFilters = (state) => state.blog.filters;
export const selectHasMoreBlogs = (state) => state.blog.hasMore;

// Export reducer
export default blogSlice.reducer; 