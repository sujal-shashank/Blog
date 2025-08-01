import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirebaseDB, COLLECTIONS } from '../config/firebaseConfig';

class CommentService {
  constructor() {
    this.db = null;
  }

  initialize() {
    this.db = getFirebaseDB();
  }

  // Add a comment to a blog post
  async addComment(commentData) {
    try {
      this.initialize();
      
      const comment = {
        ...commentData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likesCount: 0,
        repliesCount: 0,
        isEdited: false,
      };

      const docRef = await addDoc(collection(this.db, COLLECTIONS.COMMENTS), comment);
      
      // Update blog comment count
      const blogRef = doc(this.db, COLLECTIONS.BLOGS, commentData.blogId);
      await updateDoc(blogRef, {
        commentsCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      // Update user stats
      if (commentData.authorId) {
        const userRef = doc(this.db, COLLECTIONS.USERS, commentData.authorId);
        await updateDoc(userRef, {
          'stats.totalComments': increment(1),
          updatedAt: serverTimestamp(),
        });
      }

      return { id: docRef.id, ...comment };
    } catch (error) {
      throw new Error(`Failed to add comment: ${error.message}`);
    }
  }

  // Get comments for a blog post
  async getComments(blogId, options = {}) {
    try {
      this.initialize();
      
      const {
        limit: limitCount = 50,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'desc',
      } = options;

      const commentsQuery = query(
        collection(this.db, COLLECTIONS.COMMENTS),
        where('blogId', '==', blogId),
        orderBy(orderByField, orderDirection),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(commentsQuery);
      const comments = [];

      querySnapshot.forEach((doc) => {
        comments.push({ id: doc.id, ...doc.data() });
      });

      return comments;
    } catch (error) {
      throw new Error(`Failed to get comments: ${error.message}`);
    }
  }

  // Get a single comment by ID
  async getCommentById(commentId) {
    try {
      this.initialize();
      
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);
      const commentSnap = await getDoc(commentRef);
      
      if (!commentSnap.exists()) {
        throw new Error('Comment not found');
      }

      return { id: commentSnap.id, ...commentSnap.data() };
    } catch (error) {
      throw new Error(`Failed to get comment: ${error.message}`);
    }
  }

  // Update a comment
  async updateComment(commentId, updates) {
    try {
      this.initialize();
      
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);
      await updateDoc(commentRef, {
        ...updates,
        updatedAt: serverTimestamp(),
        isEdited: true,
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to update comment: ${error.message}`);
    }
  }

  // Delete a comment
  async deleteComment(commentId, blogId, authorId) {
    try {
      this.initialize();
      
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);
      await deleteDoc(commentRef);

      // Update blog comment count
      if (blogId) {
        const blogRef = doc(this.db, COLLECTIONS.BLOGS, blogId);
        await updateDoc(blogRef, {
          commentsCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      }

      // Update user stats
      if (authorId) {
        const userRef = doc(this.db, COLLECTIONS.USERS, authorId);
        await updateDoc(userRef, {
          'stats.totalComments': increment(-1),
          updatedAt: serverTimestamp(),
        });
      }

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete comment: ${error.message}`);
    }
  }

  // Like a comment
  async likeComment(commentId, userId) {
    try {
      this.initialize();
      
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);

      // Check if already liked (you might want to create a separate likes collection for comments)
      // For now, we'll just increment the count
      await updateDoc(commentRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to like comment: ${error.message}`);
    }
  }

  // Unlike a comment
  async unlikeComment(commentId, userId) {
    try {
      this.initialize();
      
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);

      await updateDoc(commentRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to unlike comment: ${error.message}`);
    }
  }

  // Add a reply to a comment
  async addReply(commentId, replyData) {
    try {
      this.initialize();
      
      const reply = {
        ...replyData,
        parentCommentId: commentId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likesCount: 0,
        isEdited: false,
      };

      const docRef = await addDoc(collection(this.db, COLLECTIONS.COMMENTS), reply);
      
      // Update parent comment reply count
      const commentRef = doc(this.db, COLLECTIONS.COMMENTS, commentId);
      await updateDoc(commentRef, {
        repliesCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      // Update blog comment count
      if (replyData.blogId) {
        const blogRef = doc(this.db, COLLECTIONS.BLOGS, replyData.blogId);
        await updateDoc(blogRef, {
          commentsCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      }

      return { id: docRef.id, ...reply };
    } catch (error) {
      throw new Error(`Failed to add reply: ${error.message}`);
    }
  }

  // Get replies for a comment
  async getReplies(commentId, options = {}) {
    try {
      this.initialize();
      
      const {
        limit: limitCount = 20,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'asc',
      } = options;

      const repliesQuery = query(
        collection(this.db, COLLECTIONS.COMMENTS),
        where('parentCommentId', '==', commentId),
        orderBy(orderByField, orderDirection),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(repliesQuery);
      const replies = [];

      querySnapshot.forEach((doc) => {
        replies.push({ id: doc.id, ...doc.data() });
      });

      return replies;
    } catch (error) {
      throw new Error(`Failed to get replies: ${error.message}`);
    }
  }

  // Get user's comments
  async getUserComments(userId, options = {}) {
    try {
      this.initialize();
      
      const {
        limit: limitCount = 20,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'desc',
      } = options;

      const commentsQuery = query(
        collection(this.db, COLLECTIONS.COMMENTS),
        where('authorId', '==', userId),
        where('parentCommentId', '==', null), // Only top-level comments
        orderBy(orderByField, orderDirection),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(commentsQuery);
      const comments = [];

      querySnapshot.forEach((doc) => {
        comments.push({ id: doc.id, ...doc.data() });
      });

      return comments;
    } catch (error) {
      throw new Error(`Failed to get user comments: ${error.message}`);
    }
  }

  // Report a comment
  async reportComment(commentId, reportData) {
    try {
      this.initialize();
      
      const report = {
        commentId,
        ...reportData,
        createdAt: serverTimestamp(),
        status: 'pending',
      };

      await addDoc(collection(this.db, COLLECTIONS.REPORTS), report);

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to report comment: ${error.message}`);
    }
  }

  // Get comment statistics for a blog
  async getCommentStats(blogId) {
    try {
      this.initialize();
      
      const commentsQuery = query(
        collection(this.db, COLLECTIONS.COMMENTS),
        where('blogId', '==', blogId)
      );

      const querySnapshot = await getDocs(commentsQuery);
      
      const stats = {
        totalComments: 0,
        totalReplies: 0,
        totalLikes: 0,
      };

      querySnapshot.forEach((doc) => {
        const comment = doc.data();
        stats.totalComments++;
        stats.totalLikes += comment.likesCount || 0;
        
        if (comment.parentCommentId) {
          stats.totalReplies++;
        }
      });

      return stats;
    } catch (error) {
      throw new Error(`Failed to get comment stats: ${error.message}`);
    }
  }
}

// Create and export singleton instance
const commentService = new CommentService();

// Export functions for backward compatibility
export const addComment = (commentData) => commentService.addComment(commentData);
export const getComments = (blogId, options) => commentService.getComments(blogId, options);
export const getCommentById = (commentId) => commentService.getCommentById(commentId);
export const updateComment = (commentId, updates) => commentService.updateComment(commentId, updates);
export const deleteComment = (commentId, blogId, authorId) => commentService.deleteComment(commentId, blogId, authorId);
export const likeComment = (commentId, userId) => commentService.likeComment(commentId, userId);
export const unlikeComment = (commentId, userId) => commentService.unlikeComment(commentId, userId);
export const addReply = (commentId, replyData) => commentService.addReply(commentId, replyData);
export const getReplies = (commentId, options) => commentService.getReplies(commentId, options);
export const getUserComments = (userId, options) => commentService.getUserComments(userId, options);
export const reportComment = (commentId, reportData) => commentService.reportComment(commentId, reportData);
export const getCommentStats = (blogId) => commentService.getCommentStats(blogId);

// Export the service instance
export default commentService; 