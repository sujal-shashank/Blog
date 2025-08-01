import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  addComment as addCommentService,
  getComments as getCommentsService,
  updateComment as updateCommentService,
  deleteComment as deleteCommentService,
  likeComment as likeCommentService,
  unlikeComment as unlikeCommentService,
  addReply as addReplyService,
  getReplies as getRepliesService,
} from '../../services/commentService';

// Async thunks
export const addComment = createAsyncThunk(
  'comments/addComment',
  async (commentData, { rejectWithValue }) => {
    try {
      const result = await addCommentService(commentData);
      return result;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchComments = createAsyncThunk(
  'comments/fetchComments',
  async (blogId, { rejectWithValue }) => {
    try {
      const comments = await getCommentsService(blogId);
      return { blogId, comments };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateComment = createAsyncThunk(
  'comments/updateComment',
  async ({ commentId, updates }, { rejectWithValue }) => {
    try {
      await updateCommentService(commentId, updates);
      return { commentId, updates };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async ({ commentId, blogId, authorId }, { rejectWithValue }) => {
    try {
      await deleteCommentService(commentId, blogId, authorId);
      return { commentId, blogId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const likeComment = createAsyncThunk(
  'comments/likeComment',
  async ({ commentId, userId }, { rejectWithValue }) => {
    try {
      await likeCommentService(commentId, userId);
      return { commentId, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const unlikeComment = createAsyncThunk(
  'comments/unlikeComment',
  async ({ commentId, userId }, { rejectWithValue }) => {
    try {
      await unlikeCommentService(commentId, userId);
      return { commentId, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addReply = createAsyncThunk(
  'comments/addReply',
  async ({ commentId, replyData }, { rejectWithValue }) => {
    try {
      const result = await addReplyService(commentId, replyData);
      return { commentId, reply: result };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchReplies = createAsyncThunk(
  'comments/fetchReplies',
  async (commentId, { rejectWithValue }) => {
    try {
      const replies = await getRepliesService(commentId);
      return { commentId, replies };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  comments: {},
  replies: {},
  loading: false,
  error: null,
  currentBlogId: null,
};

// Comment slice
const commentSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    clearComments: (state) => {
      state.comments = {};
      state.replies = {};
      state.currentBlogId = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    setCurrentBlogId: (state, action) => {
      state.currentBlogId = action.payload;
    },
    addCommentOptimistic: (state, action) => {
      const { blogId, comment } = action.payload;
      if (!state.comments[blogId]) {
        state.comments[blogId] = [];
      }
      state.comments[blogId].unshift(comment);
    },
    updateCommentOptimistic: (state, action) => {
      const { blogId, commentId, updates } = action.payload;
      if (state.comments[blogId]) {
        const commentIndex = state.comments[blogId].findIndex(
          comment => comment.id === commentId
        );
        if (commentIndex !== -1) {
          state.comments[blogId][commentIndex] = {
            ...state.comments[blogId][commentIndex],
            ...updates,
          };
        }
      }
    },
    removeCommentOptimistic: (state, action) => {
      const { blogId, commentId } = action.payload;
      if (state.comments[blogId]) {
        state.comments[blogId] = state.comments[blogId].filter(
          comment => comment.id !== commentId
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Add comment
      .addCase(addComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.loading = false;
        const { blogId, comment } = action.payload;
        if (!state.comments[blogId]) {
          state.comments[blogId] = [];
        }
        state.comments[blogId].unshift(comment);
      })
      .addCase(addComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch comments
      .addCase(fetchComments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.loading = false;
        const { blogId, comments } = action.payload;
        state.comments[blogId] = comments;
        state.currentBlogId = blogId;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update comment
      .addCase(updateComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId, updates } = action.payload;
        const blogId = state.currentBlogId;
        
        if (state.comments[blogId]) {
          const commentIndex = state.comments[blogId].findIndex(
            comment => comment.id === commentId
          );
          if (commentIndex !== -1) {
            state.comments[blogId][commentIndex] = {
              ...state.comments[blogId][commentIndex],
              ...updates,
            };
          }
        }
      })
      .addCase(updateComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete comment
      .addCase(deleteComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId, blogId } = action.payload;
        
        if (state.comments[blogId]) {
          state.comments[blogId] = state.comments[blogId].filter(
            comment => comment.id !== commentId
          );
        }
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Like comment
      .addCase(likeComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(likeComment.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId } = action.payload;
        const blogId = state.currentBlogId;
        
        if (state.comments[blogId]) {
          const commentIndex = state.comments[blogId].findIndex(
            comment => comment.id === commentId
          );
          if (commentIndex !== -1) {
            state.comments[blogId][commentIndex].likesCount += 1;
            state.comments[blogId][commentIndex].isLiked = true;
          }
        }
      })
      .addCase(likeComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Unlike comment
      .addCase(unlikeComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(unlikeComment.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId } = action.payload;
        const blogId = state.currentBlogId;
        
        if (state.comments[blogId]) {
          const commentIndex = state.comments[blogId].findIndex(
            comment => comment.id === commentId
          );
          if (commentIndex !== -1) {
            state.comments[blogId][commentIndex].likesCount -= 1;
            state.comments[blogId][commentIndex].isLiked = false;
          }
        }
      })
      .addCase(unlikeComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add reply
      .addCase(addReply.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addReply.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId, reply } = action.payload;
        
        if (!state.replies[commentId]) {
          state.replies[commentId] = [];
        }
        state.replies[commentId].push(reply);
        
        // Update parent comment reply count
        const blogId = state.currentBlogId;
        if (state.comments[blogId]) {
          const commentIndex = state.comments[blogId].findIndex(
            comment => comment.id === commentId
          );
          if (commentIndex !== -1) {
            state.comments[blogId][commentIndex].repliesCount += 1;
          }
        }
      })
      .addCase(addReply.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch replies
      .addCase(fetchReplies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReplies.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId, replies } = action.payload;
        state.replies[commentId] = replies;
      })
      .addCase(fetchReplies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const {
  clearComments,
  clearError,
  setCurrentBlogId,
  addCommentOptimistic,
  updateCommentOptimistic,
  removeCommentOptimistic,
} = commentSlice.actions;

// Export selectors
export const selectComments = (state) => state.comments.comments;
export const selectReplies = (state) => state.comments.replies;
export const selectCommentsLoading = (state) => state.comments.loading;
export const selectCommentsError = (state) => state.comments.error;
export const selectCurrentBlogId = (state) => state.comments.currentBlogId;

export const selectCommentsByBlogId = (state, blogId) => 
  state.comments.comments[blogId] || [];

export const selectRepliesByCommentId = (state, commentId) => 
  state.comments.replies[commentId] || [];

// Export reducer
export default commentSlice.reducer; 